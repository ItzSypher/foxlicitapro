import { describe, expect, it } from "vitest";
import { MAX_RETROATIVO_MS, PAUSA_VISITA_MS, ehNovaDesde, visitaDoRadar } from "./novidade";

const HORA = 3_600_000;
const AGORA = Date.parse("2026-12-04T15:00:00Z");
const iso = (ms: number) => new Date(ms).toISOString();

describe("ehNovaDesde", () => {
  it("publicada a partir do marco é nova; antes dele, não", () => {
    const desde = AGORA - 2 * HORA;
    expect(ehNovaDesde(iso(AGORA - HORA), desde, AGORA)).toBe(true);
    expect(ehNovaDesde(iso(desde), desde, AGORA)).toBe(true);
    expect(ehNovaDesde(iso(desde - 1), desde, AGORA)).toBe(false);
  });
  it("aceita até 1 h de relógio adiantado, mas não publicação do futuro", () => {
    expect(ehNovaDesde(iso(AGORA + 30 * 60_000), AGORA - HORA, AGORA)).toBe(true);
    expect(ehNovaDesde(iso(AGORA + 2 * HORA), AGORA - HORA, AGORA)).toBe(false);
  });
  it("sem data ou data inválida não é nova", () => {
    expect(ehNovaDesde(null, 0, AGORA)).toBe(false);
    expect(ehNovaDesde(undefined, 0, AGORA)).toBe(false);
    expect(ehNovaDesde("ontem", 0, AGORA)).toBe(false);
  });
});

describe("visitaDoRadar", () => {
  it("sem registro: últimas 24 h, e grava a abertura sem marco anterior", () => {
    const r = visitaDoRadar(null, AGORA);
    expect(r.desde).toBe(AGORA - 24 * HORA);
    expect(r.gravar).toEqual({ ultima: iso(AGORA), anterior: null });
  });
  it("registro ilegível vale como sem registro", () => {
    expect(visitaDoRadar("{quebrado", AGORA).desde).toBe(AGORA - 24 * HORA);
    expect(visitaDoRadar(JSON.stringify({ ultima: "x" }), AGORA).desde).toBe(AGORA - 24 * HORA);
  });
  it("volta depois da pausa: a última abertura vira o marco", () => {
    const ultima = AGORA - 5 * HORA;
    const r = visitaDoRadar(JSON.stringify({ ultima: iso(ultima), anterior: iso(AGORA - 30 * HORA) }), AGORA);
    expect(r.desde).toBe(ultima);
    expect(r.gravar).toEqual({ ultima: iso(AGORA), anterior: iso(ultima) });
  });
  it("recarregar ou paginar na mesma visita mantém o marco (as novas não somem)", () => {
    const anterior = AGORA - 20 * HORA;
    const r = visitaDoRadar(JSON.stringify({ ultima: iso(AGORA - PAUSA_VISITA_MS + 1000), anterior: iso(anterior) }), AGORA);
    expect(r.desde).toBe(anterior);
    expect(r.gravar.anterior).toBe(iso(anterior));
  });
  it("quem passou semanas fora vê no máximo 7 dias como novos", () => {
    const r = visitaDoRadar(JSON.stringify({ ultima: iso(AGORA - 40 * 24 * HORA), anterior: null }), AGORA);
    expect(r.desde).toBe(AGORA - MAX_RETROATIVO_MS);
  });
});
