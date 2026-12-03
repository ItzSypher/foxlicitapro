import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { classificarRota, decidirAcesso } from "./rotas";

const PUBLICAS = [
  "/lp",
  "/lp/",
  "/documentacao",
  "/documentacao/api",
  "/p/abc123",
  "/atestado/token",
  "/atestado/verificar",
  "/api/cron/coleta",
  "/api/cron/radar",
  "/api/cron/alertas",
  "/api/whatsapp/webhook",
  "/robots.txt",
  "/sitemap.xml",
  "/raposa.svg",
  "/icon.svg",
  "/favicon.ico",
];

const PRIVADAS = [
  "/radar",
  "/radar/fora-rj",
  "/pipeline",
  "/propostas",
  "/propostas/abc",
  "/propostas/x.png",
  "/propostas/abc/comprovante/e1",
  "/licitacao/1/2026/3",
  "/caixa",
  "/equipe",
  "/admin/empresas",
  "/acervo/1/arquivo",
  "/resultados/csv",
  "/api/pncp/busca",
  "/api/pncp/contratacoes",
  "/api/ibge/municipios",
  "/api/assistente/chat",
  "/api/novidades",
  "/api/whatsapp",
  "/api/cron",
  "/lp/outra",
  "/p",
  "/atestado",
  "/documentacaox",
  "/file.svg",
];

describe("classificação das rotas", () => {
  it.each(PUBLICAS)("%s abre sem login", (caminho) => {
    expect(classificarRota(caminho)).toBe("publica");
  });

  it.each(PRIVADAS)("%s exige sessão", (caminho) => {
    expect(classificarRota(caminho)).toBe("privada");
  });

  it("separa início, login e sair", () => {
    expect(classificarRota("/")).toBe("inicio");
    expect(classificarRota("/login")).toBe("login");
    expect(classificarRota("/login/sair")).toBe("sair");
    expect(classificarRota("/login/outra")).toBe("privada");
  });
});

describe("decisão de acesso", () => {
  it("sem sessão: páginas internas vão ao login e /api devolve 401", () => {
    expect(decidirAcesso("/radar", false)).toEqual({ acao: "redirecionar", para: "/login" });
    expect(decidirAcesso("/propostas/x.png", false)).toEqual({ acao: "redirecionar", para: "/login" });
    expect(decidirAcesso("/api/novidades", false)).toEqual({ acao: "nao_autorizado" });
    expect(decidirAcesso("/api/ibge/municipios", false)).toEqual({ acao: "nao_autorizado" });
  });

  it("com sessão: rotas internas seguem", () => {
    expect(decidirAcesso("/radar", true)).toEqual({ acao: "seguir" });
    expect(decidirAcesso("/api/novidades", true)).toEqual({ acao: "seguir" });
  });

  it("/lp abre para quem entrou e para quem não entrou, sem redirecionar", () => {
    expect(decidirAcesso("/lp", false)).toEqual({ acao: "seguir" });
    expect(decidirAcesso("/lp", true)).toEqual({ acao: "seguir" });
  });

  it("raiz e login mandam quem já entrou ao Radar", () => {
    expect(decidirAcesso("/", true)).toEqual({ acao: "redirecionar", para: "/radar" });
    expect(decidirAcesso("/login", true)).toEqual({ acao: "redirecionar", para: "/radar" });
    expect(decidirAcesso("/", false)).toEqual({ acao: "seguir" });
    expect(decidirAcesso("/login", false)).toEqual({ acao: "seguir" });
  });

  it("/login/sair sempre segue, para limpar o cookie", () => {
    expect(decidirAcesso("/login/sair", false)).toEqual({ acao: "seguir" });
    expect(decidirAcesso("/login/sair", true)).toEqual({ acao: "seguir" });
  });

  it("cron e webhook seguem sem sessão (conferem o próprio segredo)", () => {
    expect(decidirAcesso("/api/cron/radar", false)).toEqual({ acao: "seguir" });
    expect(decidirAcesso("/api/whatsapp/webhook", false)).toEqual({ acao: "seguir" });
  });
});

describe("matcher do proxy", () => {
  // O matcher precisa ser literal em proxy.ts; aqui se lê o texto e se testa o padrão.
  const fonte = readFileSync(new URL("../proxy.ts", import.meta.url), "utf8");
  const bruto = /matcher:\s*\[\s*"((?:[^"\\]|\\.)*)"\s*\]/.exec(fonte)?.[1];
  const padrao = new RegExp(`^${(bruto ?? "").replace(/\\\\/g, "\\")}$`);

  it("encontrou o matcher", () => {
    expect(bruto).toBeDefined();
  });

  it("deixa fora só os arquivos internos do Next e os 3 estáticos públicos", () => {
    for (const fora of ["/_next/static/chunks/a.js", "/_next/image", "/favicon.ico", "/icon.svg", "/raposa.svg"]) {
      expect(padrao.test(fora), fora).toBe(false);
    }
  });

  it("passa pelo proxy tudo o mais, inclusive caminhos que terminam em extensão de imagem", () => {
    for (const dentro of [
      "/",
      "/lp",
      "/radar",
      "/propostas/x.png",
      "/licitacao/1/2026/3.svg",
      "/api/novidades",
      "/api/cron/radar",
      "/robots.txt",
      "/sitemap.xml",
      "/favicon.icox",
      "/_next/data/x.json",
    ]) {
      expect(padrao.test(dentro), dentro).toBe(true);
    }
  });
});
