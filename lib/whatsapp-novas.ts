import "server-only";
import { payloadDoBotao, type NovaDoRamo } from "@/core/whatsapp-alertas";
import {
  NOVAS_POR_MENSAGEM,
  chaveListaNovas,
  contextoDasNovas,
  lerListaDeNovas,
  proximasDaLista,
  serializarListaNovas,
  textoFichaNova,
  textoNovas,
} from "@/core/whatsapp-novas";
import { gravarConfig, lerConfig, type VinculoWa } from "@/db/whatsapp";
import { novasNaoVistas, registrarNovasVistas } from "@/lib/whatsapp-alertas-cron";
import { enviarParaPessoa } from "@/lib/whatsapp-envio";
import { gerarPropostaPeloWhatsapp, type RespostaWa } from "@/lib/whatsapp-propostas";

/**
 * Novas do ramo pelo WhatsApp: o que há de novo quando a pessoa responde, "mais", "ver N" e "proposta N".
 * A última lista mostrada fica em wa_config (chave por pessoa). Nunca registra texto de mensagem nem número.
 */

/** Depois de um envio de novas ao responder, só volta a mandar depois deste tempo (várias mensagens seguidas não repetem). */
const PAUSA_ENVIO_MS = 3_600_000;
const SEM_LISTA = "Não tenho uma lista recente. Mande *mais* para ver as novas do seu ramo.";

function chaveEnvio(usuarioId: string): string {
  return `novaspush:${usuarioId}`;
}

async function guardar(v: VinculoWa, itens: ReadonlyArray<NovaDoRamo>, mostradas: number, agora: Date): Promise<void> {
  await gravarConfig(chaveListaNovas(v.usuarioId), serializarListaNovas(itens, mostradas, agora));
}

/**
 * A pessoa respondeu (saudação, botão ou mensagem que reabriu a janela): manda as novas que ela ainda não viu, 5 por vez.
 * Só para quem recebe novas no resumo e no máximo uma vez por hora. Devolve se enviou.
 */
export async function enviarNovasAoResponder(v: VinculoWa, agora: Date): Promise<boolean> {
  if (!v.escolhas.novas && !v.escolhas.grandes) return false;
  const ultimo = Date.parse((await lerConfig(chaveEnvio(v.usuarioId))) ?? "");
  if (!Number.isNaN(ultimo) && agora.getTime() - ultimo < PAUSA_ENVIO_MS) return false;
  const novas = await novasNaoVistas(v, agora);
  if (novas.length === 0) return false;
  const primeiras = novas.slice(0, NOVAS_POR_MENSAGEM);
  const ok = await enviarParaPessoa(v, textoNovas(primeiras, 0, novas.length - primeiras.length, novas.length), agora, { resposta: true });
  if (!ok) return false;
  await registrarNovasVistas(v, primeiras, agora);
  await guardar(v, novas, primeiras.length, agora);
  await gravarConfig(chaveEnvio(v.usuarioId), agora.toISOString());
  return true;
}

/** "mais": as próximas 5 da lista guardada; sem lista (ou acabou), refaz com o que a pessoa ainda não viu. */
export async function maisNovas(v: VinculoWa, agora: Date): Promise<RespostaWa> {
  let lista = lerListaDeNovas(await lerConfig(chaveListaNovas(v.usuarioId)), agora);
  if (lista === null || proximasDaLista(lista).itens.length === 0) {
    const frescas = await novasNaoVistas(v, agora);
    if (frescas.length === 0) return { texto: "Não tenho outras novas do seu ramo agora. Mande *prazos* ou *pipeline* para ver o que está em andamento." };
    lista = { itens: frescas, mostradas: 0, em: agora.toISOString() };
  }
  const proximas = proximasDaLista(lista);
  await registrarNovasVistas(v, proximas.itens, agora);
  await guardar(v, lista.itens, lista.mostradas + proximas.itens.length, agora);
  return { texto: textoNovas(proximas.itens, lista.mostradas, proximas.sobram, lista.itens.length) };
}

/** A nova de número N entre as já mostradas, ou o texto de resposta quando não dá. */
async function novaDaLista(v: VinculoWa, numero: number, agora: Date): Promise<{ nova: NovaDoRamo } | { texto: string }> {
  const lista = lerListaDeNovas(await lerConfig(chaveListaNovas(v.usuarioId)), agora);
  if (lista === null || lista.mostradas === 0) return { texto: SEM_LISTA };
  const nova = numero <= lista.mostradas ? lista.itens[numero - 1] : undefined;
  if (nova === undefined) return { texto: `A lista tem ${lista.mostradas} ${lista.mostradas === 1 ? "licitação" : "licitações"}. Responda um número de 1 a ${lista.mostradas}.` };
  return { nova };
}

/** "ver N": ficha curta, link e os botões Participar e Descartar. */
export async function fichaDaNova(v: VinculoWa, numero: number, agora: Date): Promise<RespostaWa> {
  const r = await novaDaLista(v, numero, agora);
  if ("texto" in r) return { texto: r.texto };
  return {
    texto: textoFichaNova(r.nova, numero),
    botoes: [
      { titulo: "Participar", payload: payloadDoBotao({ tipo: "participar", itemId: r.nova.id }) },
      { titulo: "Descartar", payload: payloadDoBotao({ tipo: "descartar", itemId: r.nova.id }) },
    ],
  };
}

/** "proposta N": monta o rascunho da nova N (põe no Pipeline se ainda não estiver). */
export async function propostaDaNova(v: VinculoWa, numero: number, agora: Date): Promise<RespostaWa> {
  const r = await novaDaLista(v, numero, agora);
  if ("texto" in r) return { texto: r.texto };
  return gerarPropostaPeloWhatsapp(v, { itemId: r.nova.id }, agora);
}

/** Novas para o contexto do assistente: a lista guardada ou, sem ela, as que a pessoa ainda não viu. Vazio se falhar. */
export async function contextoDeNovas(v: VinculoWa, agora: Date): Promise<string> {
  try {
    const lista = lerListaDeNovas(await lerConfig(chaveListaNovas(v.usuarioId)), agora);
    return contextoDasNovas(lista !== null ? lista.itens : await novasNaoVistas(v, agora));
  } catch {
    return "";
  }
}
