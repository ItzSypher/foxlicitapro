/**
 * Regra de acesso por rota, usada pelo proxy. Lógica pura (sem Next, sem banco) para poder ser testada.
 * Tudo o que não está listado aqui como público exige sessão válida (cookie assinado, verificado e não vencido).
 */

export type TipoRota =
  /** Abre para qualquer pessoa, logada ou não. */
  | "publica"
  /** Apresentação em `/`: quem já entrou vai para o Radar. */
  | "inicio"
  /** Tela de login: quem já entrou vai para o Radar. */
  | "login"
  /** Limpa o cookie de uma sessão que o servidor não aceita mais. */
  | "sair"
  /** Todo o resto: exige sessão. */
  | "privada";

export type DecisaoAcesso =
  | { acao: "seguir" }
  | { acao: "redirecionar"; para: string }
  | { acao: "nao_autorizado" };

/** Arquivos estáticos servidos sem login (a página pública e o login usam). */
const ARQUIVOS_PUBLICOS: ReadonlySet<string> = new Set([
  "/favicon.ico",
  "/icon.svg",
  "/raposa.svg",
  "/robots.txt",
  "/sitemap.xml",
]);

/** Páginas públicas de endereço exato. */
const PAGINAS_PUBLICAS: ReadonlySet<string> = new Set(["/lp", "/documentacao"]);

/**
 * Prefixos públicos. Cada um se protege por conta própria:
 * - /p/ e /atestado/: o token no endereço é a credencial (proposta e atestado compartilhados).
 * - /documentacao/: a parte técnica confere a sessão dentro da página.
 * - /api/cron/: a rota confere o segredo do agendador.
 */
const PREFIXOS_PUBLICOS: readonly string[] = ["/p/", "/atestado/", "/documentacao/", "/api/cron/"];

/** Chamadas de fora com assinatura própria (webhook do WhatsApp). */
const ROTAS_COM_ASSINATURA: ReadonlySet<string> = new Set(["/api/whatsapp/webhook"]);

function normalizar(caminho: string): string {
  return caminho.length > 1 && caminho.endsWith("/") ? caminho.slice(0, -1) : caminho;
}

export function classificarRota(caminho: string): TipoRota {
  const p = normalizar(caminho);
  if (p === "/") return "inicio";
  if (p === "/login") return "login";
  if (p === "/login/sair") return "sair";
  if (PAGINAS_PUBLICAS.has(p) || ARQUIVOS_PUBLICOS.has(p) || ROTAS_COM_ASSINATURA.has(p)) return "publica";
  if (PREFIXOS_PUBLICOS.some((prefixo) => caminho.startsWith(prefixo))) return "publica";
  return "privada";
}

/** O que o proxy faz com o pedido, dado o caminho e se há sessão válida. */
export function decidirAcesso(caminho: string, autenticado: boolean): DecisaoAcesso {
  switch (classificarRota(caminho)) {
    case "publica":
    case "sair":
      return { acao: "seguir" };
    case "inicio":
    case "login":
      return autenticado ? { acao: "redirecionar", para: "/radar" } : { acao: "seguir" };
    case "privada":
      if (autenticado) return { acao: "seguir" };
      return caminho.startsWith("/api/") ? { acao: "nao_autorizado" } : { acao: "redirecionar", para: "/login" };
  }
}
