/**
 * Parâmetros da calculadora de parceiro (seção "Seja parceiro" da página pública).
 * O preço ainda não é público: com MOSTRAR_VALORES desligado a página mostra só proporções e nenhum valor em reais.
 * Ligar o MOSTRAR_VALORES é decisão do dono.
 */

/** Mensalidade de referência por usuário, só para a conta. Faixa do modelo de negócio: R$ 800 a R$ 1.000 (docs/MODELO-NEGOCIO.md). */
export const MENSALIDADE_REFERENCIA = 900;

/** Revenda: 30% recorrente sobre o valor pago, enquanto o cliente pagar (docs/MODELO-NEGOCIO.md, seção 4). */
export const COMISSAO = 0.3;

/** Desligado: a página mostra só quantas mensalidades caem por mês, sem percentual e sem valor. Ligado: resultado em R$ (decisão do dono, e mostra a parte do parceiro). */
export const MOSTRAR_VALORES: boolean = false;

/** Limites do seletor de empresas indicadas. */
export const EMPRESAS_MIN = 1;
export const EMPRESAS_MAX = 30;
export const EMPRESAS_INICIAL = 8;

/** Ganho recorrente do mês: valor em R$ (com a flag ligada) ou número de mensalidades inteiras (desligada). */
export function ganhoRecorrente(empresas: number): { mensalidades: number; reais: number } {
  const mensalidades = empresas * COMISSAO;
  return { mensalidades, reais: mensalidades * MENSALIDADE_REFERENCIA };
}
