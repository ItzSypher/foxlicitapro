/**
 * "Novo" no Radar: licitação publicada no PNCP desde a visita anterior da pessoa à tela
 * (sem registro, nas últimas 24 h). Funções puras; a gravação da visita fica em app/(app)/radar/page.tsx.
 */

const HORA_MS = 3_600_000;
const DIA_MS = 24 * HORA_MS;
/** O relógio do órgão pode adiantar a publicação em até 1 h. */
const FOLGA_MS = HORA_MS;
/** Quem volta depois de semanas não vê tudo como novo: vale no máximo este tempo para trás. */
export const MAX_RETROATIVO_MS = 7 * DIA_MS;
/** Recarregar ou paginar dentro deste intervalo continua na mesma visita; passou dele, a visita anterior vira o marco. */
export const PAUSA_VISITA_MS = 30 * 60_000;

/** O que se guarda por pessoa (ISO 8601): a última abertura e o marco da visita anterior. */
export interface VisitaGuardada {
  ultima: string;
  anterior: string | null;
}

export function ehNovaDesde(dataPublicacao: string | null | undefined, desde: number, agora: number): boolean {
  const publicada = Date.parse(dataPublicacao ?? "");
  return !Number.isNaN(publicada) && publicada >= desde && publicada <= agora + FOLGA_MS;
}

function lerVisita(valor: string | null): { ultima: number; anterior: number | null } | null {
  if (valor === null) return null;
  try {
    const bruto: unknown = JSON.parse(valor);
    if (typeof bruto !== "object" || bruto === null) return null;
    const { ultima, anterior } = bruto as { ultima?: unknown; anterior?: unknown };
    const u = typeof ultima === "string" ? Date.parse(ultima) : Number.NaN;
    if (Number.isNaN(u)) return null;
    const a = typeof anterior === "string" ? Date.parse(anterior) : Number.NaN;
    return { ultima: u, anterior: Number.isNaN(a) ? null : a };
  } catch {
    return null;
  }
}

/** Marco "desde" (ms) desta abertura da tela e o que gravar para a próxima. */
export function visitaDoRadar(guardado: string | null, agora: number): { desde: number; gravar: VisitaGuardada } {
  const antes = lerVisita(guardado);
  const anterior = antes === null ? null : agora - antes.ultima > PAUSA_VISITA_MS ? antes.ultima : antes.anterior;
  const desde = Math.max(anterior ?? agora - DIA_MS, agora - MAX_RETROATIVO_MS);
  return {
    desde,
    gravar: { ultima: new Date(agora).toISOString(), anterior: anterior === null ? null : new Date(anterior).toISOString() },
  };
}

export function chaveVisitaRadar(usuarioId: string): string {
  return `radarvisita:${usuarioId}`;
}
