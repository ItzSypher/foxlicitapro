"use server";

import { descartar, desfazerDescarte } from "@/db/descartes";
import { lerSessao } from "@/lib/sessao";

export type RespostaDescarte = { ok: true } | { ok: false; erro: string };

const MAX_ID = 120;

function idValido(id: unknown): id is string {
  return typeof id === "string" && id.trim() !== "" && id.length <= MAX_ID;
}

/** "Não gostei": tira a oportunidade do Radar da empresa. Qualquer pessoa da equipe pode. */
export async function naoGosteiAction(id: string, objeto: string): Promise<RespostaDescarte> {
  const sessao = await lerSessao();
  if (!sessao) return { ok: false, erro: "Sessão expirada. Entre de novo." };
  if (!idValido(id)) return { ok: false, erro: "Oportunidade inválida." };
  try {
    await descartar(sessao.empresaId, sessao.usuarioId, id, typeof objeto === "string" ? objeto.slice(0, 500) : "");
    return { ok: true };
  } catch (e) {
    console.error("[radar] não gostei:", e instanceof Error ? e.message : e);
    return { ok: false, erro: "Não foi possível tirar agora. Tente de novo." };
  }
}

export async function desfazerNaoGosteiAction(id: string): Promise<RespostaDescarte> {
  const sessao = await lerSessao();
  if (!sessao) return { ok: false, erro: "Sessão expirada. Entre de novo." };
  if (!idValido(id)) return { ok: false, erro: "Oportunidade inválida." };
  try {
    await desfazerDescarte(sessao.empresaId, id);
    return { ok: true };
  } catch (e) {
    console.error("[radar] desfazer não gostei:", e instanceof Error ? e.message : e);
    return { ok: false, erro: "Não foi possível desfazer agora." };
  }
}
