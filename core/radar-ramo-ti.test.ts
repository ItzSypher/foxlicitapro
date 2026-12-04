import { describe, expect, it } from "vitest";
import { PERFIL_ORIGEM } from "./empresa";
import type { PerfilEmpresa } from "./perfil";
import { recomendar } from "./recomendacao";
import { calcularScore } from "./score";
import type { Oportunidade, OportunidadeComScore } from "./types";

const AGORA = new Date("2026-12-04T12:00:00-03:00");

/** Empresa de software/TI do exemplo do dono: atende o estado todo e quer ver estes termos. */
const EMPRESA_TI: PerfilEmpresa = {
  ...PERFIL_ORIGEM,
  id: "ti",
  porte: "me",
  dataAbertura: null,
  cnaes: PERFIL_ORIGEM.cnaes.filter((c) => c.codigo === "61.90-6-99" || c.codigo === "95.11-8-00"),
  foco: ["tecnologia", "inovação", "chatbot", "automação", "software"],
  focoEvitar: [],
};

function oportunidade(objeto: string, parcial: Partial<Oportunidade> = {}): Oportunidade {
  return {
    id: `x-${objeto.length}`,
    objeto,
    valorEstimado: 824_000,
    orgao: "CISNOVO",
    orgaoCnpj: "11111111000111",
    unidade: "Consórcio",
    municipio: "Itaperuna",
    codigoIbge: "3302205",
    uf: "RJ",
    regiao: "rj",
    modalidadeId: 8,
    modalidadeNome: "Dispensa",
    dataAbertura: "2026-12-03T08:00:00-03:00",
    dataEncerramento: "2026-12-10T08:00:00-03:00",
    anoCompra: 2026,
    sequencialCompra: 1,
    linkPncp: "https://pncp.gov.br/app/editais/1/2026/1",
    linkOrigem: null,
    ...parcial,
  };
}

function pontuada(objeto: string, perfil: PerfilEmpresa = EMPRESA_TI): OportunidadeComScore {
  const o = oportunidade(objeto);
  return { ...o, score: calcularScore(o, "servicos", AGORA, undefined, perfil) };
}

function apareceNoRadar(objeto: string, perfil: PerfilEmpresa = EMPRESA_TI): boolean {
  return recomendar([pontuada(objeto, perfil)], "servicos", AGORA, 30, undefined, perfil).length > 0;
}

const RUINS = [
  "Credenciamento de pessoas jurídicas, clínicas, hospitais e profissionais para prestação de serviços médico-hospitalares de Cirurgia Vascular, com uso de tecnologia e inovação nos procedimentos",
  "Credenciamento de empresas para prestar serviço de ultrassonografia, com tecnologia de imagem digital",
  "Contratação de empresa para serviços de limpeza e conservação com tecnologia de ponta e sistema de gestão de resíduos",
  "Credenciamento de laboratórios para exames clínicos com automação de resultados",
  "Prestação de serviços de manutenção de elevadores com inovação tecnológica",
  "Serviço de transporte escolar com tecnologia de rastreamento",
  "Credenciamento de clínicas para consultas ambulatoriais e procedimentos de saúde",
  "Serviços de engenharia para obra de pavimentação com tecnologia de última geração",
];

const BONS = [
  "Contratação de empresa para desenvolvimento de software de gestão municipal",
  "Prestação de serviços de licenciamento de software de chatbot para atendimento ao cidadão",
  "Contratação de solução de automação de processos administrativos com inteligência artificial e software",
  "Prestação de serviços de suporte técnico em TI e manutenção de computadores",
  "Contratação de empresa especializada em cabeamento estruturado e rede lógica",
  "Implantação de sistema de gestão informatizado com treinamento",
  "Contratação de sistema de gestão ambulatorial e hospitalar",
  "Licença de software de prontuário eletrônico para a Secretaria de Saúde",
  "Credenciamento de empresas para fornecimento de plataforma de telemedicina",
];

describe("Radar de empresa de software/TI", () => {
  it.each(RUINS)("não mostra objeto fora do ramo: %s", (objeto) => {
    expect(apareceNoRadar(objeto)).toBe(false);
  });

  it.each(BONS)("mostra objeto do ramo: %s", (objeto) => {
    expect(apareceNoRadar(objeto)).toBe(true);
  });

  it("termo genérico do foco não basta sozinho", () => {
    const s = calcularScore(oportunidade("Contratação de empresa para pintura de muros com tecnologia moderna"), "servicos", AGORA, undefined, EMPRESA_TI);
    expect(s.foco).toBeUndefined();
    expect(s.faixa).toBe("nogo");
  });

  it("termo específico do foco aparece explícito em score.foco", () => {
    expect(pontuada("Contratação de plataforma de chatbot para o portal do município").score.foco).toBe("chatbot");
  });

  it("o que a empresa pediu para evitar tira o objeto, mesmo casando com o ramo", () => {
    const perfil = { ...EMPRESA_TI, focoEvitar: ["prefeitura"] };
    const item = pontuada("Desenvolvimento de software de gestão para a prefeitura", perfil);
    expect(item.score.faixa).toBe("nogo");
    expect(item.score.alertas?.join(" ")).toContain("prefeitura");
    expect(apareceNoRadar("Desenvolvimento de software de gestão para a prefeitura", perfil)).toBe(false);
  });

  it("empresa que vende saúde continua vendo o próprio ramo", () => {
    const hospitalar = { ...EMPRESA_TI, foco: ["serviço médico"], cnaes: [] };
    expect(apareceNoRadar("Credenciamento de clínicas para serviço médico de cirurgia", hospitalar)).toBe(true);
  });
});
