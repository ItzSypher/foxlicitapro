import { normalizarTexto } from "./cnae-keywords";
import type { Frente } from "./types";

/** Serviço dito no próprio objeto: "Prestação de serviços", "Serviço de...", "Credenciamento de...", "Contratação de empresa para execução/manutenção...". */
const SERVICO =
  /^(?:servicos?|credenciamento|prestacao de servic|contratacao de (?:empresa |pessoa juridica )?(?:especializada )?(?:para (?:a |o )?)?(?:prestacao|execucao|manutencao|realizacao|servic))|(?<![a-z0-9])prestacao de servic/;

/** Compra de bem: o objeto começa por aquisição/compra/fornecimento, ou contrata empresa para fornecer. */
const COMPRA =
  /^(?:aquisicao|aquisicoes|compra|compras|fornecimento|registro de precos? (?:para|visando) (?:a |o )?(?:futura |eventual )?(?:aquisicao|compra|fornecimento)|contratacao de empresa (?:especializada )?(?:para (?:o |a )?)?(?:fornecimento|aquisicao))/;

/**
 * O que o objeto diz que é: compra de bem (produtos) ou serviço. null quando o texto não deixa claro.
 * Serviço escrito com todas as letras ganha da compra ("aquisição ... com prestação de serviços de instalação").
 */
export function naturezaDoObjeto(objeto: string): Frente | null {
  const texto = normalizarTexto(objeto);
  if (SERVICO.test(texto)) return "servicos";
  if (COMPRA.test(texto)) return "produtos";
  return null;
}
