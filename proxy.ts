import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { COOKIE_SESSAO, lerToken } from "@/lib/auth";
import { classificarRota, decidirAcesso } from "@/lib/rotas";

/**
 * Porteiro de todas as rotas. A regra de quem é público está em lib/rotas.ts; o resto exige sessão válida
 * (cookie assinado e conferido, não vencido). Sem sessão: páginas vão ao /login e /api/* devolve 401.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Só confere o cookie quando a decisão depende dele (rota pública não gasta a verificação).
  const tipo = classificarRota(pathname);
  const precisaSessao = tipo === "inicio" || tipo === "login" || tipo === "privada";
  const autenticado = precisaSessao
    ? (await lerToken(request.cookies.get(COOKIE_SESSAO)?.value, process.env.APP_SECRET)) !== null
    : false;

  const decisao = decidirAcesso(pathname, autenticado);
  if (decisao.acao === "redirecionar") return NextResponse.redirect(new URL(decisao.para, request.url));
  if (decisao.acao === "nao_autorizado") return NextResponse.json({ erro: "Sessão necessária." }, { status: 401 });
  return NextResponse.next();
}

// Só ficam fora do proxy os arquivos internos do Next e os 3 arquivos estáticos públicos, com o nome inteiro.
// Nada de excluir por extensão: um endereço como /propostas/x.png não pode pular a conferência de sessão.
export const config = {
  matcher: ["/((?!_next/static/|_next/image|favicon\\.ico$|icon\\.svg$|raposa\\.svg$).*)"],
};
