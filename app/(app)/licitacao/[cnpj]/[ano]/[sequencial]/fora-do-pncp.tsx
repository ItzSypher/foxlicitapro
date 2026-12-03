import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { OportunidadeComScore } from "@/core/types";
import { resumirObjeto } from "@/core/objeto";
import { formatarMoeda } from "@/lib/formato";

const BOTAO =
  "inline-flex h-11 items-center gap-1.5 rounded-control px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-brand";

function dataHora(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "sem data";
  return d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });
}

function enderecoWeb(valor: string | null | undefined): string | null {
  const v = (valor ?? "").trim();
  return /^https?:\/\//i.test(v) ? v : null;
}

/**
 * A compra não abriu no PNCP: ou ele não tem essa compra (só está no portal de origem / Alerta Licitação,
 * ou já foi encerrada e retirada), ou não respondeu agora. Mostra o que foi salvo no Pipeline e os links.
 */
export function LicitacaoForaDoPncp({
  motivo,
  salvo,
  encerrada,
  linkPncp,
}: {
  motivo: "nao-existe" | "falhou";
  salvo: OportunidadeComScore | null;
  encerrada: boolean;
  linkPncp: string;
}) {
  const origem = enderecoWeb(salvo?.linkOrigem) ?? enderecoWeb(salvo?.linkAlerta);
  const aviso =
    motivo === "falhou"
      ? "O PNCP não respondeu agora. Os dados abaixo são os que ficaram salvos."
      : encerrada
        ? "Essa compra já encerrou e o PNCP não a mostra mais."
        : "Essa compra não está publicada no PNCP. Veja os detalhes no portal de origem.";
  return (
    <div className="flex flex-col gap-4 pb-20 lg:pb-0">
      <h1 className="text-[22px] leading-tight font-semibold text-ink">
        {salvo ? resumirObjeto(salvo.objeto) || "Licitação" : "Licitação"}
      </h1>
      <div role="status" className="rounded-card border border-border border-l-4 border-l-warning bg-surface px-4 py-3 text-sm text-ink">
        {aviso}
      </div>
      {salvo ? (
        <dl className="grid gap-x-6 gap-y-3 rounded-card bg-surface p-4 text-sm sm:grid-cols-2">
          <div className="sm:col-span-2">
            <dt className="text-xs text-muted-foreground">Objeto</dt>
            <dd className="text-ink">{salvo.objeto}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Órgão</dt>
            <dd className="text-ink">{salvo.orgao}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Local</dt>
            <dd className="text-ink">
              {salvo.municipio}/{salvo.uf}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Modalidade</dt>
            <dd className="text-ink">{salvo.modalidadeNome}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Encerramento</dt>
            <dd className="text-ink tabular-nums">{dataHora(salvo.dataEncerramento)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Valor estimado</dt>
            <dd className="text-ink tabular-nums">{salvo.valorEstimado === null ? "Não informado" : formatarMoeda(salvo.valorEstimado)}</dd>
          </div>
        </dl>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {origem ? (
          <a href={origem} target="_blank" rel="noopener noreferrer" className={`${BOTAO} bg-brand-fill text-black hover:opacity-90`}>
            Abrir no portal de origem
            <ExternalLink aria-hidden="true" className="size-4" />
          </a>
        ) : null}
        <a href={linkPncp} target="_blank" rel="noopener noreferrer" className={`${BOTAO} text-brand hover:underline`}>
          Procurar no PNCP
          <ExternalLink aria-hidden="true" className="size-4" />
        </a>
        <Link href="/pipeline" className={`${BOTAO} text-muted-foreground hover:text-ink`}>
          Voltar ao Pipeline
        </Link>
      </div>
    </div>
  );
}
