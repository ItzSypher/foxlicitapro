import { describe, expect, it } from "vitest";
import { naturezaDoObjeto } from "./natureza";

describe("naturezaDoObjeto", () => {
  it("compra de bem é produtos", () => {
    expect(naturezaDoObjeto("Aquisição de 02 (dois) discos rígidos internos (HD)")).toBe("produtos");
    expect(naturezaDoObjeto("Aquisição de licenças de software de antivírus")).toBe("produtos");
    expect(naturezaDoObjeto("Contratação de empresa para fornecimento de programa de análise de risco")).toBe("produtos");
    expect(naturezaDoObjeto("Registro de preços para futura aquisição de notebooks")).toBe("produtos");
  });

  it("serviço escrito no objeto é serviços", () => {
    expect(naturezaDoObjeto("Prestação de serviços de manutenção de computadores")).toBe("servicos");
    expect(naturezaDoObjeto("Serviço de subscrição, na modalidade SaaS, de licenças de software")).toBe("servicos");
    expect(naturezaDoObjeto("Contratação de empresa especializada para prestação de serviços de suporte")).toBe("servicos");
    expect(naturezaDoObjeto("Aquisição de câmeras com prestação de serviço de instalação")).toBe("servicos");
  });

  it("texto vago fica sem natureza", () => {
    expect(naturezaDoObjeto("Software em ambiente web/nuvem destinado à gestão")).toBeNull();
    expect(naturezaDoObjeto("Disponibilização, implantação e manutenção de sistema")).toBeNull();
  });
});

describe("score com natureza e foco", async () => {
  const { calcularScore } = await import("./score");
  const { PERFIL_ORIGEM } = await import("./empresa");
  const base = {
    id: "x", objeto: "", valorEstimado: 5000, orgao: "Órgão", orgaoCnpj: "00000000000191", unidade: "U",
    municipio: "Rio de Janeiro", codigoIbge: "3304557", uf: "RJ", regiao: "capital" as const, modalidadeId: 8 as const,
    modalidadeNome: "Dispensa", dataAbertura: null, dataEncerramento: "2099-01-01T12:00:00-03:00",
    anoCompra: 2026, sequencialCompra: 1, linkPncp: "https://pncp.gov.br", linkOrigem: null,
  };
  const perfil = { ...PERFIL_ORIGEM, foco: ["software", "programa"] };

  it("compra de licença com foco de software fica em produtos, não em serviços", () => {
    const s = calcularScore({ ...base, objeto: "Aquisição de licenças de software antivírus" }, "servicos", new Date(), undefined, perfil);
    expect(s.frenteCasada).toBe("produtos");
  });

  it("programa de análise de risco não casa com o foco de software", () => {
    const s = calcularScore({ ...base, objeto: "Contratação de programa de análise de risco ocupacional" }, "servicos", new Date(), undefined, perfil);
    expect(s.foco).toBeUndefined();
    expect(s.cnaesCasados).not.toContain("61.90-6-99");
  });
});
