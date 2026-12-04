"use client";

import { useState } from "react";
import { LIMITE_FOCO_CARACTERES, LIMITE_FOCO_TERMOS, normalizarFoco } from "@/core/perfil";
import { CLASSE_CAMPO } from "./editor-perfil";

/** Termos que um MEI de TI costuma oferecer; um toque adiciona ao foco. */
const SUGESTOES_FOCO = [
  "site institucional",
  "redesign",
  "desenvolvimento de sistema",
  "software",
  "aplicativo",
  "material de escritório",
  "suprimentos de informática",
  "equipamentos de informática",
  "chatbot",
  "automação",
  "inteligência artificial",
] as const;

/** Termos de outros ramos que costumam aparecer sem ter a ver com TI. */
const SUGESTOES_EVITAR = ["hospitalar", "médico", "cirurgia", "obra", "veículo", "alimentação", "limpeza predial"] as const;

type Tipo = "foco" | "evitar";

const TEXTOS: Record<Tipo, { titulo: string; descricao: string; exemplo: string; sugestoes: readonly string[] }> = {
  foco: {
    titulo: "Foco da empresa",
    descricao: "O que você mais quer vender. Licitações com estes termos ganham nota máxima de ramo. Palavras genéricas, como tecnologia ou sistema, só valem junto de uma atividade sua.",
    exemplo: "Ex.: site institucional",
    sugestoes: SUGESTOES_FOCO,
  },
  evitar: {
    titulo: "Não quero ver",
    descricao: "Licitação com qualquer destes termos sai do Radar, mesmo que case com o seu ramo.",
    exemplo: "Ex.: hospitalar",
    sugestoes: SUGESTOES_EVITAR,
  },
};

interface Props {
  foco: string[];
  onChange: (foco: string[]) => void;
  /** "evitar" é a lista do que a empresa não quer ver; o padrão é o foco */
  tipo?: Tipo;
}

/** Termos que o dono mais quer vender, como chips que se adicionam e se removem. */
export function EditorFoco({ foco, onChange, tipo = "foco" }: Props) {
  const textos = TEXTOS[tipo];
  const [texto, setTexto] = useState("");
  const cheio = foco.length >= LIMITE_FOCO_TERMOS;

  const jaTem = new Set(foco.map((t) => t.toLowerCase()));
  const sugestoes = textos.sugestoes.filter((s) => !jaTem.has(s));

  function adicionar() {
    if (texto.trim() === "") return;
    onChange(normalizarFoco([...foco, texto]));
    setTexto("");
  }

  return (
    <section id={tipo} data-tour={`empresa-${tipo}`} className="flex scroll-mt-20 flex-col gap-2 rounded-card border border-border bg-surface p-4">
      <label htmlFor={`${tipo}-termo`} className="text-base font-semibold text-ink">
        {textos.titulo}
      </label>
      <p className="text-[13px] text-muted-foreground">{textos.descricao}</p>
      {foco.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {foco.map((termo) => (
            <li key={termo} className="inline-flex min-h-8 items-center gap-1 rounded-full border border-border bg-ground pr-1 pl-3 text-sm text-ink">
              <span className="break-words">{termo}</span>
              <button
                type="button"
                aria-label={`Remover ${termo}`}
                onClick={() => onChange(foco.filter((t) => t !== termo))}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {sugestoes.length > 0 && !cheio ? (
        <ul aria-label="Sugestões" className="flex flex-wrap gap-2">
          {sugestoes.map((sugestao) => (
            <li key={sugestao}>
              <button
                type="button"
                onClick={() => onChange(normalizarFoco([...foco, sugestao]))}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-dashed border-border px-3 text-[13px] text-muted-foreground outline-none hover:border-brand hover:text-ink focus-visible:ring-2 focus-visible:ring-brand md:min-h-8"
              >
                + {sugestao}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex gap-2">
        <input
          id={`${tipo}-termo`}
          value={texto}
          maxLength={LIMITE_FOCO_CARACTERES}
          disabled={cheio}
          placeholder={cheio ? `Limite de ${LIMITE_FOCO_TERMOS} termos` : textos.exemplo}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              adicionar();
            }
          }}
          className={CLASSE_CAMPO}
        />
        <button
          type="button"
          onClick={adicionar}
          disabled={cheio || texto.trim() === ""}
          className="h-11 shrink-0 cursor-pointer rounded-control border border-border px-4 text-sm font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-60"
        >
          Adicionar
        </button>
      </div>
    </section>
  );
}
