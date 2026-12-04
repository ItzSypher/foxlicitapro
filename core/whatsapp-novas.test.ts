import { describe, expect, it } from "vitest";
import type { NovaDoRamo } from "./whatsapp-alertas";
import {
  NOVAS_POR_MENSAGEM,
  VALIDADE_NOVAS_MS,
  contextoDasNovas,
  lerListaDeNovas,
  proximasDaLista,
  serializarListaNovas,
  textoFichaNova,
  textoNovas,
} from "./whatsapp-novas";

const AGORA = new Date("2026-12-04T15:00:00Z");

function nova(i: number): NovaDoRamo {
  return {
    id: `12345678000199-1-${String(i).padStart(6, "0")}/2026`,
    objeto: `Aquisição de toner ${i}`,
    valor: 1000 * i,
    municipio: "Nova Iguaçu",
    uf: "RJ",
    modalidade: "Dispensa",
    dataEncerramento: "2026-12-10T17:00:00Z",
    bateu: null,
  };
}
const novas = (n: number) => Array.from({ length: n }, (_, i) => nova(i + 1));

describe("lista de novas guardada", () => {
  it("vai e volta pelo texto; a ordem e o ponteiro se mantêm", () => {
    const lista = lerListaDeNovas(serializarListaNovas(novas(7), 5, AGORA), AGORA);
    expect(lista?.itens).toHaveLength(7);
    expect(lista?.mostradas).toBe(5);
  });
  it("vencida (mais de 6 h), ilegível ou de formato errado vale como sem lista", () => {
    const antiga = serializarListaNovas(novas(2), 1, new Date(AGORA.getTime() - VALIDADE_NOVAS_MS - 1));
    expect(lerListaDeNovas(antiga, AGORA)).toBeNull();
    expect(lerListaDeNovas(null, AGORA)).toBeNull();
    expect(lerListaDeNovas("{", AGORA)).toBeNull();
    expect(lerListaDeNovas(JSON.stringify({ itens: [{ id: 1 }], mostradas: 0, em: AGORA.toISOString() }), AGORA)).toBeNull();
  });
  it("o ponteiro nunca passa do tamanho da lista", () => {
    expect(lerListaDeNovas(serializarListaNovas(novas(2), 9, AGORA), AGORA)?.mostradas).toBe(2);
  });
});

describe("proximasDaLista", () => {
  it("5 por vez, a partir do que já foi mostrado, e diz quantas sobram", () => {
    const lista = { itens: novas(12), mostradas: 0, em: AGORA.toISOString() };
    const a = proximasDaLista(lista);
    expect(a.itens.map((n) => n.objeto)).toEqual(novas(5).map((n) => n.objeto));
    expect(a.sobram).toBe(7);
    const b = proximasDaLista({ ...lista, mostradas: 10 });
    expect(b.itens).toHaveLength(2);
    expect(b.sobram).toBe(0);
    expect(proximasDaLista({ ...lista, mostradas: 12 }).itens).toEqual([]);
  });
});

describe("textos das novas", () => {
  it("primeira mensagem: título com o total, numeração de 1 e convite para mais", () => {
    const t = textoNovas(novas(NOVAS_POR_MENSAGEM), 0, 7, 12);
    expect(t).toContain("🆕 12 novas do seu ramo desde o último aviso");
    expect(t).toContain("1. *Aquisição de toner 1*");
    expect(t).toContain("5. *Aquisição de toner 5*");
    expect(t).toContain("Faltam 7. Responda *mais*");
    expect(t).toContain("*ver N*");
    expect(t).toContain("*proposta N*");
  });
  it("continuação: a numeração segue e, sem sobras, não convida para mais", () => {
    const t = textoNovas(novas(2).map((n, i) => ({ ...n, objeto: `Item ${i + 6}` })), 5, 0, 7);
    expect(t).toContain("🆕 Mais 2 do seu ramo");
    expect(t).toContain("6. *Item 6*");
    expect(t).not.toContain("Faltam");
  });
  it("ficha leva o número, o link da licitação e o prazo", () => {
    const t = textoFichaNova(nova(3), 3);
    expect(t).toContain("3. *Aquisição de toner 3*");
    expect(t).toContain("/licitacao/12345678000199/2026/3");
    expect(t).toContain("Fecha 10/12");
  });
  it("contexto do assistente: vazio sem novas; com id, objeto e limite de linhas", () => {
    expect(contextoDasNovas([])).toBe("");
    const t = contextoDasNovas(novas(30));
    expect(t).toContain("(30;");
    expect(t).toContain(nova(1).id);
    expect(t.split("\n")).toHaveLength(11);
  });
});
