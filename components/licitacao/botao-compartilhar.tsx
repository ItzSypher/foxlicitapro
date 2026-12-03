"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

interface Props {
  titulo: string;
  linkPncp: string;
  /** Caminho da página da licitação no sistema (quem recebe precisa ter acesso) */
  caminho: string;
  className: string;
}

/** Texto enviado: título, edital público no PNCP e a página no sistema. */
export function textoCompartilhar(titulo: string, linkPncp: string, linkSistema: string): string {
  return `${titulo}\n\nEdital no PNCP: ${linkPncp}\nNo FoxLicita: ${linkSistema}`;
}

/**
 * Compartilha a licitação: no celular abre a folha do sistema (WhatsApp, e-mail...);
 * sem ela, copia o texto e oferece o WhatsApp.
 */
export function BotaoCompartilhar({ titulo, linkPncp, caminho, className }: Props) {
  const [copiado, setCopiado] = useState(false);

  function texto(): string {
    return textoCompartilhar(titulo, linkPncp, `${window.location.origin}${caminho}`);
  }

  async function compartilhar() {
    const corpo = texto();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: titulo, text: corpo });
        return;
      } catch {
        // a pessoa fechou a folha; cai na cópia
      }
    }
    try {
      await navigator.clipboard.writeText(corpo);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(corpo)}`, "_blank", "noopener");
    }
  }

  return (
    <>
      <button type="button" onClick={compartilhar} className={className}>
        {copiado ? <Check aria-hidden="true" className="size-4" /> : <Share2 aria-hidden="true" className="size-4" />}
        {copiado ? "Link copiado" : "Compartilhar"}
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(textoCompartilhar(titulo, linkPncp, caminho))}`}
        onClick={(e) => {
          e.preventDefault();
          window.open(`https://wa.me/?text=${encodeURIComponent(texto())}`, "_blank", "noopener");
        }}
        className={className}
      >
        WhatsApp
      </a>
      <span aria-live="polite" className="sr-only">
        {copiado ? "Texto da licitação copiado" : ""}
      </span>
    </>
  );
}
