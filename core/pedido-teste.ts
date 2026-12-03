/** Pedido de teste vindo da página pública: validação e textos. Sem acesso a rede nem a banco. */

export const UFS = [
  "AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO", "MA", "MG", "MS", "MT", "PA", "PB",
  "PE", "PI", "PR", "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO",
] as const;

export interface PedidoTeste {
  nome: string;
  empresa: string;
  /** Só dígitos; vazio quando a pessoa não informou */
  cnpj: string;
  /** Só dígitos, com DDD */
  whatsapp: string;
  ramo: string;
  estados: string[];
  perfil: "empresa" | "consultor";
}

export type ResultadoValidacao = { ok: true; pedido: PedidoTeste } | { ok: false; erros: Partial<Record<keyof PedidoTeste, string>> };

function texto(valor: FormDataEntryValue | null, max: number): string {
  if (typeof valor !== "string") return "";
  return valor.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

function digitos(valor: FormDataEntryValue | null, max: number): string {
  return typeof valor === "string" ? valor.replace(/\D/g, "").slice(0, max) : "";
}

/** Dígitos verificadores do CNPJ. */
export function cnpjValido(cnpj: string): boolean {
  if (!/^\d{14}$/.test(cnpj) || /^(\d)\1{13}$/.test(cnpj)) return false;
  const calc = (base: string, pesos: number[]) => {
    const soma = pesos.reduce((s, p, i) => s + Number(base[i]) * p, 0);
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  const d1 = calc(cnpj, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = calc(cnpj, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return d1 === Number(cnpj[12]) && d2 === Number(cnpj[13]);
}

export function validarPedido(dados: FormData): ResultadoValidacao {
  const nome = texto(dados.get("nome"), 80);
  const empresa = texto(dados.get("empresa"), 120);
  const cnpj = digitos(dados.get("cnpj"), 14);
  let whatsapp = digitos(dados.get("whatsapp"), 13);
  if (whatsapp.length === 13 && whatsapp.startsWith("55")) whatsapp = whatsapp.slice(2);
  const ramo = texto(dados.get("ramo"), 160);
  const estados = [...new Set(dados.getAll("estados").filter((v): v is string => typeof v === "string"))].filter((uf) =>
    (UFS as readonly string[]).includes(uf),
  );
  const perfil = dados.get("perfil") === "consultor" ? "consultor" : "empresa";

  const erros: Partial<Record<keyof PedidoTeste, string>> = {};
  if (nome.length < 2) erros.nome = "Escreva o seu nome.";
  if (empresa.length < 2) erros.empresa = "Escreva o nome da empresa.";
  if (cnpj !== "" && !cnpjValido(cnpj)) erros.cnpj = "Confira o CNPJ: os números não batem.";
  if (whatsapp.length < 10 || whatsapp.length > 11) erros.whatsapp = "Use o WhatsApp com DDD, por exemplo 21 99999-0000.";
  if (ramo.length < 3) erros.ramo = "Conte o que a empresa mais vende.";

  if (Object.keys(erros).length > 0) return { ok: false, erros };
  return { ok: true, pedido: { nome, empresa, cnpj, whatsapp, ramo, estados, perfil } };
}

function formatarCnpj(c: string): string {
  return c.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
}

function formatarZap(z: string): string {
  return z.length === 11 ? z.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3") : z.replace(/^(\d{2})(\d{4})(\d{4})$/, "($1) $2-$3");
}

/** Linhas do pedido, usadas no e-mail e na mensagem de WhatsApp. */
export function linhasPedido(p: PedidoTeste): string[] {
  return [
    `Nome: ${p.nome}`,
    `Empresa: ${p.empresa}`,
    `CNPJ: ${p.cnpj ? formatarCnpj(p.cnpj) : "não informado"}`,
    `WhatsApp: ${formatarZap(p.whatsapp)}`,
    `Ramo: ${p.ramo}`,
    `Estados: ${p.estados.length > 0 ? p.estados.join(", ") : "não informados"}`,
    `Perfil: ${p.perfil === "consultor" ? "consultor ou analista de licitação" : "empresa"}`,
  ];
}

export function mensagemWhatsapp(p: PedidoTeste): string {
  return ["Olá! Quero testar o FoxLicita Pro.", "", ...linhasPedido(p)].join("\n");
}
