"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ChevronDown, Clock, FilePlus2 } from "lucide-react";
import { PontoVivo } from "@/components/radar/selos-vivos";
import { linkInternoDaOportunidade, temChavePncp } from "@/core/link-oportunidade";
import { resumirObjeto } from "@/core/objeto";
import { grupoDoPrazo, horaDoPrazo, pendentesDeProposta } from "@/core/pipeline-prazos";
import { cn } from "@/lib/utils";
import { ROTULO_ETAPA, type ItemPipeline } from "./tipos";

const BOTAO_LINHA =
  "inline-flex h-11 items-center rounded-control px-2.5 text-[13px] font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-brand lg:h-8";

/** Abre o item do mesmo jeito que o "Abrir" do card: página interna da licitação ou link externo. */
export function LinkAbrirItem({ dado, className }: { dado: ItemPipeline; className?: string }) {
  const link = linkInternoDaOportunidade(dado.item);
  if (link === null) return null;
  return (
    <Link
      href={link.href}
      {...(link.externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(BOTAO_LINHA, "text-brand underline-offset-4 hover:underline", className)}
    >
      Abrir
    </Link>
  );
}

/** Rota de criação de proposta já existente (a mesma do botão "Criar proposta" da licitação); null sem chave do PNCP. */
export function rotaDaProposta(dado: ItemPipeline): string | null {
  const o = dado.item;
  if (!temChavePncp(o)) return null;
  return `/propostas/nova?compra=${o.orgaoCnpj}-${o.anoCompra}-${o.sequencialCompra}`;
}

const VISIVEIS = 3;

function Bloco({
  tom,
  titulo,
  itens,
  podeCriarProposta,
}: {
  tom: "hoje" | "amanha";
  titulo: string;
  itens: ItemPipeline[];
  podeCriarProposta: boolean;
}) {
  const [aberto, setAberto] = useState(false);
  const vermelho = tom === "hoje";
  const Icone = vermelho ? AlertTriangle : Clock;
  const mostrados = aberto ? itens : itens.slice(0, VISIVEIS);
  const escondidos = itens.length - mostrados.length;
  return (
    <section
      aria-label={titulo}
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-card border border-border border-l-4 bg-surface",
        vermelho ? "border-l-negative" : "border-l-warning",
      )}
    >
      <header className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-ink">
          <span className={cn("relative inline-flex shrink-0", vermelho ? "text-negative" : "text-warning")}>
            <Icone aria-hidden="true" className="size-4" />
            <span className="absolute -top-0.5 -right-1">
              <PontoVivo className={vermelho ? "bg-negative" : "bg-warning"} />
            </span>
          </span>
          {titulo}
        </h2>
        <span className="text-xs text-muted-foreground">{vermelho ? "Faça a proposta hoje" : "Ainda sem proposta"}</span>
      </header>
      <ul className="flex flex-col divide-y divide-border">
        {mostrados.map((dado) => {
          const proposta = podeCriarProposta ? rotaDaProposta(dado) : null;
          return (
            <li key={dado.id} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5">
              <span
                className={cn(
                  "inline-flex h-7 shrink-0 items-center rounded-control px-2 text-[13px] font-semibold tabular-nums",
                  vermelho ? "bg-pill-neg-bg text-pill-neg-fg" : "bg-pill-warn-bg text-pill-warn-fg",
                )}
              >
                {horaDoPrazo(dado.item.dataEncerramento)}
              </span>
              <p className="flex min-w-0 flex-1 basis-48 flex-col">
                <span className="line-clamp-1 text-sm font-medium text-ink" title={dado.item.objeto}>
                  {resumirObjeto(dado.item.objeto)}
                </span>
                <span className="line-clamp-1 text-xs text-muted-foreground">
                  {ROTULO_ETAPA[dado.etapa]} · {dado.responsavelNome ?? "Sem responsável"}
                </span>
              </p>
              <span className="flex shrink-0 items-center gap-1">
                <LinkAbrirItem dado={dado} />
                {proposta === null ? null : (
                  <Link href={proposta} className={cn(BOTAO_LINHA, "bg-brand-fill text-black hover:opacity-90")}>
                    <FilePlus2 aria-hidden="true" className="mr-1 size-3.5" />
                    Fazer proposta
                  </Link>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      {itens.length > VISIVEIS ? (
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          className="flex h-10 items-center justify-center gap-1 border-t border-border text-[13px] font-medium text-brand outline-none hover:bg-active focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
        >
          {aberto ? "Mostrar menos" : `Ver mais ${escondidos}`}
          <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform", aberto && "rotate-180")} />
        </button>
      ) : null}
    </section>
  );
}

function frase(n: number, hoje: boolean): string {
  const verbo = n === 1 ? "fecha" : "fecham";
  return hoje ? `${n} ${verbo} hoje sem proposta` : `${n} ${verbo} amanhã`;
}

/**
 * Faixa de alerta no topo do Pipeline: o que fecha hoje sem proposta (vermelho) e o que fecha amanhã (âmbar).
 * Some quando não há pendência. O pulso do ícone só anima se o aparelho não pediu menos movimento.
 */
export function FaixaPrazo({
  itens,
  agora,
  podeCriarProposta,
}: {
  itens: ItemPipeline[];
  agora: number;
  podeCriarProposta: boolean;
}) {
  const pendentes = pendentesDeProposta(itens, agora);
  if (pendentes.length === 0) return null;
  const hoje = pendentes.filter((i) => grupoDoPrazo(i.item.dataEncerramento, agora) === "hoje");
  const amanha = pendentes.filter((i) => grupoDoPrazo(i.item.dataEncerramento, agora) === "amanha");
  return (
    <div
      data-tour="pipeline-alerta-prazo"
      role="region"
      aria-label="Prazos sem proposta"
      className={cn("grid shrink-0 gap-3", hoje.length > 0 && amanha.length > 0 && "lg:grid-cols-2")}
    >
      {hoje.length > 0 ? (
        <Bloco tom="hoje" titulo={frase(hoje.length, true)} itens={hoje} podeCriarProposta={podeCriarProposta} />
      ) : null}
      {amanha.length > 0 ? (
        <Bloco tom="amanha" titulo={frase(amanha.length, false)} itens={amanha} podeCriarProposta={podeCriarProposta} />
      ) : null}
    </div>
  );
}
