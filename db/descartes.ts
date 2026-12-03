import "server-only";
import { sql } from "@/db/client";

/** Ids que a empresa tirou do Radar com "Não gostei". */
export async function idsDescartados(empresaId: string): Promise<Set<string>> {
  const linhas = await sql`select oportunidade_id from radar_descartes where empresa_id = ${empresaId}`;
  return new Set(linhas.map((l) => String(l.oportunidade_id)));
}

export async function descartar(empresaId: string, usuarioId: string, oportunidadeId: string, objeto: string): Promise<void> {
  await sql`
    insert into radar_descartes (empresa_id, oportunidade_id, usuario_id, objeto)
    values (${empresaId}, ${oportunidadeId}, ${usuarioId}, ${objeto})
    on conflict (empresa_id, oportunidade_id) do nothing
  `;
}

export async function desfazerDescarte(empresaId: string, oportunidadeId: string): Promise<void> {
  await sql`delete from radar_descartes where empresa_id = ${empresaId} and oportunidade_id = ${oportunidadeId}`;
}
