import { describe, expect, it } from "vitest";
import { cnpjValido, mensagemWhatsapp, validarPedido } from "./pedido-teste";

function form(campos: Record<string, string | string[]>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(campos)) {
    for (const item of Array.isArray(v) ? v : [v]) f.append(k, item);
  }
  return f;
}

const valido = {
  nome: "Ana Souza",
  empresa: "Papelaria Central",
  cnpj: "11.222.333/0001-81",
  whatsapp: "(21) 99876-5432",
  ramo: "papel, toner e material de escritório",
  estados: ["RJ", "ES", "XX"],
};

describe("cnpjValido", () => {
  it("aceita CNPJ com dígitos certos e recusa os errados", () => {
    expect(cnpjValido("11222333000181")).toBe(true);
    expect(cnpjValido("11222333000182")).toBe(false);
    expect(cnpjValido("00000000000000")).toBe(false);
    expect(cnpjValido("123")).toBe(false);
  });
});

describe("validarPedido", () => {
  it("normaliza os campos e descarta estados desconhecidos", () => {
    const r = validarPedido(form(valido));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.pedido.cnpj).toBe("11222333000181");
    expect(r.pedido.whatsapp).toBe("21998765432");
    expect(r.pedido.estados).toEqual(["RJ", "ES"]);
    expect(r.pedido.perfil).toBe("empresa");
  });

  it("aceita WhatsApp com 55 na frente e CNPJ em branco", () => {
    const r = validarPedido(form({ ...valido, cnpj: "", whatsapp: "+55 21 99876-5432" }));
    expect(r.ok && r.pedido.whatsapp).toBe("21998765432");
    expect(r.ok && r.pedido.cnpj).toBe("");
  });

  it("aponta cada campo com problema", () => {
    const r = validarPedido(form({ nome: "", empresa: "x", cnpj: "11222333000182", whatsapp: "999", ramo: "" }));
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(Object.keys(r.erros).sort()).toEqual(["cnpj", "empresa", "nome", "ramo", "whatsapp"]);
  });

  it("corta texto longo e tira caracteres de controle", () => {
    const r = validarPedido(form({ ...valido, nome: `Ana\u0000\n${"a".repeat(200)}` }));
    expect(r.ok && r.pedido.nome.length).toBe(80);
    expect(r.ok && r.pedido.nome.includes("\u0000")).toBe(false);
  });
});

describe("mensagemWhatsapp", () => {
  it("monta o texto com os dados formatados", () => {
    const r = validarPedido(form({ ...valido, perfil: "consultor" }));
    if (!r.ok) throw new Error("pedido deveria ser válido");
    const m = mensagemWhatsapp(r.pedido);
    expect(m).toContain("CNPJ: 11.222.333/0001-81");
    expect(m).toContain("WhatsApp: (21) 99876-5432");
    expect(m).toContain("Perfil: consultor ou analista de licitação");
  });
});
