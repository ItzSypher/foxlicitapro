import { linhaDaNova, type NovaDoRamo } from "./whatsapp-alertas";

/**
 * Novas do ramo pelo WhatsApp: a lista mostrada por pessoa (para "mais", "ver N" e "proposta N") e os textos.
 * Funções puras; a leitura do banco e o envio ficam em lib/whatsapp-novas.ts.
 */

/** Quantas novas saem por mensagem. */
export const NOVAS_POR_MENSAGEM = 5;
/** A lista vale por 6 h, como a das propostas: depois disso a pessoa pede "mais" e ela é refeita. */
export const VALIDADE_NOVAS_MS = 6 * 3_600_000;
/** A lista guardada leva no máximo isto (o Radar já limita a 40 por frente). */
const MAX_GUARDADAS = 80;
const MAX_OBJETO_GUARDADO = 300;

/** Lista guardada: as novas na ordem, quantas já foram mostradas (numeração contínua) e quando. */
export interface ListaDeNovas {
  itens: NovaDoRamo[];
  mostradas: number;
  em: string;
}

export function chaveListaNovas(usuarioId: string): string {
  return `novasel:${usuarioId}`;
}

export function serializarListaNovas(itens: ReadonlyArray<NovaDoRamo>, mostradas: number, agora: Date): string {
  const guardadas = itens.slice(0, MAX_GUARDADAS).map((n) => ({ ...n, objeto: n.objeto.slice(0, MAX_OBJETO_GUARDADO) }));
  return JSON.stringify({ itens: guardadas, mostradas: Math.min(mostradas, guardadas.length), em: agora.toISOString() });
}

function ehNova(x: unknown): x is NovaDoRamo {
  if (typeof x !== "object" || x === null) return false;
  const n = x as Record<string, unknown>;
  return (
    typeof n.id === "string" &&
    typeof n.objeto === "string" &&
    (n.valor === null || typeof n.valor === "number") &&
    typeof n.municipio === "string" &&
    typeof n.uf === "string" &&
    typeof n.modalidade === "string" &&
    typeof n.dataEncerramento === "string" &&
    (n.bateu === null || typeof n.bateu === "string")
  );
}

/** Lê a lista guardada; ilegível ou vencida (6 h) vale como "sem lista". */
export function lerListaDeNovas(valor: string | null, agora: Date): ListaDeNovas | null {
  if (valor === null) return null;
  try {
    const bruto: unknown = JSON.parse(valor);
    if (typeof bruto !== "object" || bruto === null) return null;
    const { itens, mostradas, em } = bruto as { itens?: unknown; mostradas?: unknown; em?: unknown };
    if (!Array.isArray(itens) || !itens.every(ehNova) || typeof mostradas !== "number" || typeof em !== "string") return null;
    const idade = agora.getTime() - Date.parse(em);
    if (Number.isNaN(idade) || idade < 0 || idade > VALIDADE_NOVAS_MS) return null;
    return { itens, mostradas: Math.max(0, Math.min(Math.floor(mostradas), itens.length)), em };
  } catch {
    return null;
  }
}

/** Próximas novas ainda não mostradas da lista e quantas sobram depois delas. */
export function proximasDaLista(lista: ListaDeNovas, quantas: number = NOVAS_POR_MENSAGEM): { itens: NovaDoRamo[]; sobram: number } {
  const itens = lista.itens.slice(lista.mostradas, lista.mostradas + quantas);
  return { itens, sobram: lista.itens.length - lista.mostradas - itens.length };
}

const COMANDOS_DAS_NOVAS = "Responda *ver N* para a ficha ou *proposta N* para montar a proposta.";

/**
 * Mensagem com as novas de uma vez só. `inicio`: quantas já foram mostradas antes (a numeração continua);
 * `sobram`: quantas ainda faltam depois destas; `total`: tamanho da lista inteira.
 */
export function textoNovas(itens: ReadonlyArray<NovaDoRamo>, inicio: number, sobram: number, total: number): string {
  const titulo =
    inicio === 0
      ? `🆕 ${total} ${total === 1 ? "nova do seu ramo" : "novas do seu ramo"} desde o último aviso`
      : `🆕 Mais ${itens.length} do seu ramo`;
  const linhas = itens.map((n, i) => linhaDaNova(n, inicio + i + 1));
  const rodape = sobram > 0 ? [`Faltam ${sobram}. Responda *mais* para ver as próximas.`, COMANDOS_DAS_NOVAS] : [COMANDOS_DAS_NOVAS];
  return [titulo, ...linhas, ...rodape].join("\n\n");
}

/** Ficha curta de uma nova: o mesmo bloco da lista (título, valor, local, prazo, o que bateu e link), com o número dela. */
export function textoFichaNova(n: NovaDoRamo, numero: number): string {
  return linhaDaNova(n, numero);
}

/** Linhas curtas das novas para o contexto do assistente (id, objeto, valor, local e prazo). */
export function contextoDasNovas(itens: ReadonlyArray<NovaDoRamo>, max: number = 10): string {
  if (itens.length === 0) return "";
  const linhas = itens.slice(0, max).map((n, i) => {
    const valor = n.valor === null ? "valor sigiloso" : `R$ ${Math.round(n.valor)}`;
    return `${i + 1}. id ${n.id} · ${n.objeto.replace(/\s+/g, " ").trim().slice(0, 160)} · ${valor} · ${n.municipio}/${n.uf} · fecha ${n.dataEncerramento}`;
  });
  return `Novas do Radar ainda não decididas (${itens.length}; as primeiras):\n${linhas.join("\n")}`;
}
