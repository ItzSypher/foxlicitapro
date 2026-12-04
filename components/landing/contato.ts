/** WhatsApp comercial da Fox TI, (21) 2070-6930. Trocar aqui se o número de vendas mudar. */
export const WHATSAPP_FOX = "552120706930";

export function linkWhatsappFox(texto: string): string {
  return `https://wa.me/${WHATSAPP_FOX}?text=${encodeURIComponent(texto)}`;
}

/** WhatsApp de quem quer ser parceiro (indicar ou revender), (21) 99429-7816. Separado do WHATSAPP_FOX, que segue no pedido de teste e no rodapé. */
export const WHATSAPP_PARCEIRO = "5521994297816";
export const WHATSAPP_PARCEIRO_FORMATADO = "(21) 99429-7816";

export function linkWhatsappParceiro(texto: string): string {
  return `https://wa.me/${WHATSAPP_PARCEIRO}?text=${encodeURIComponent(texto)}`;
}
