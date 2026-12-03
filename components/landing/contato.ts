/** WhatsApp comercial da Fox TI, (21) 2070-6930. Trocar aqui se o número de vendas mudar. */
export const WHATSAPP_FOX = "552120706930";

export function linkWhatsappFox(texto: string): string {
  return `https://wa.me/${WHATSAPP_FOX}?text=${encodeURIComponent(texto)}`;
}
