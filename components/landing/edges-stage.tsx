"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { hexParaCor, iniciarEdges, type CoresEdges } from "./edges-shader";

/** Brasa da marca, âmbar e creme: a luz rasa fica na brasa, a funda chega ao creme. */
const CORES: CoresEdges = {
  anil: hexParaCor("#f57e11"),
  coral: hexParaCor("#ffb347"),
  gelo: hexParaCor("#fff1d6"),
};

/** Palco com o fundo em shader nas bordas. Com `ativo` falso o canvas nem existe (o palco fica só com o fundo do CSS). */
export function EdgesStage({ ativo, className, children }: { ativo: boolean; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!ativo || !el) return;
    const runner = iniciarEdges(el, CORES);
    return () => runner.dispose();
  }, [ativo]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
