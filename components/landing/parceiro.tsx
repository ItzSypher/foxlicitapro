"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { gsap } from "gsap";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import "./parceiro.css";
import { linkWhatsappParceiro, WHATSAPP_PARCEIRO_FORMATADO } from "./contato";
import { COMISSAO, EMPRESAS_INICIAL, EMPRESAS_MAX, EMPRESAS_MIN, ganhoRecorrente, MOSTRAR_VALORES } from "./parceiro-config";

const QUEM = ["Contador", "Consultor de licitação", "Assessoria", "Outro"] as const;
const CARTEIRA = ["Até 10 empresas", "De 11 a 30", "Mais de 30"] as const;
const INDICA = ["Minha carteira de clientes", "Empresas que vendem ao governo", "Contatos do meu ramo", "Outro"] as const;

const REAL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const UMA_CASA = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const PORCENTO = Math.round(COMISSAO * 100);

function formatar(valor: number) {
  return MOSTRAR_VALORES ? REAL.format(valor) : UMA_CASA.format(valor);
}
function alvoDoGanho(empresas: number) {
  const g = ganhoRecorrente(empresas);
  return MOSTRAR_VALORES ? g.reais : g.mensalidades;
}

/** Seção "Seja parceiro": calculadora de ganho recorrente e um pedido curto que abre o WhatsApp com a mensagem pronta. */
export function Parceiro() {
  const [empresas, setEmpresas] = useState(EMPRESAS_INICIAL);
  const [erro, setErro] = useState("");
  const numero = useRef<HTMLSpanElement>(null);
  const exibido = useRef({ v: alvoDoGanho(EMPRESAS_INICIAL) });

  // O número do ganho conta até o novo valor (GSAP). Com "reduzir movimento" ele só muda.
  useEffect(() => {
    const el = numero.current;
    if (!el) return;
    const alvo = alvoDoGanho(empresas);
    const pintar = () => {
      el.textContent = formatar(exibido.current.v);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      exibido.current.v = alvo;
      pintar();
      return;
    }
    const tween = gsap.to(exibido.current, { v: alvo, duration: 0.7, ease: "power3.out", onUpdate: pintar, onComplete: pintar });
    return () => {
      tween.kill();
    };
  }, [empresas]);

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const quem = dados.get("quem");
    const carteira = dados.get("carteira");
    if (typeof quem !== "string" || typeof carteira !== "string") {
      setErro("Escolha quem você é e quantas empresas atende.");
      return;
    }
    setErro("");
    const indica = dados.getAll("indica").filter((v): v is string => typeof v === "string");
    const linhas = [
      "Olá! Quero ser parceiro do FoxLicita Pro.",
      `Sou: ${quem}`,
      `Atendo: ${carteira}`,
      `Posso indicar: ${indica.length ? indica.join("; ") : "ainda vou definir"}`,
      `Pensando em indicar cerca de ${empresas} ${empresas === 1 ? "empresa" : "empresas"}.`,
    ];
    window.open(linkWhatsappParceiro(linhas.join("\n")), "_blank", "noopener,noreferrer");
  }

  const ganho = ganhoRecorrente(empresas);
  const unidade = MOSTRAR_VALORES ? "por mês, enquanto os clientes ficarem" : ganho.mensalidades === 1 ? "mensalidade inteira por mês" : "mensalidades inteiras por mês";

  return (
    <div className="lp-parceiro" data-entra>
      <div className="lp-pcCalc">
        <div className="lp-pcTopo">
          <label htmlFor="pc-empresas">Quantas empresas você indica</label>
          <b>{empresas}</b>
        </div>
        <input
          id="pc-empresas"
          type="range"
          min={EMPRESAS_MIN}
          max={EMPRESAS_MAX}
          step={1}
          value={empresas}
          onChange={(e) => setEmpresas(Number(e.target.value))}
        />
        <div className="lp-pcPontos" aria-hidden="true">
          {Array.from({ length: EMPRESAS_MAX }, (_, i) => (
            <i key={i} className={i < empresas ? "lp-pcLigado" : undefined} style={{ "--i": i } as CSSProperties} />
          ))}
        </div>
        <div className="lp-pcResultado" aria-live="polite">
          <p className="lp-pcGanho">
            <span ref={numero}>{formatar(alvoDoGanho(EMPRESAS_INICIAL))}</span>
          </p>
          <p className="lp-pcUnidade">{unidade}</p>
        </div>
        <div className="lp-pcBarra" aria-hidden="true">
          <span style={{ transform: `scaleX(${empresas / EMPRESAS_MAX})` }} />
        </div>
        <p className="lp-pcRegra">
          {PORCENTO}% de cada mensalidade, todo mês, enquanto o cliente ficar. A Fox cobra o cliente, faz a implantação e o suporte.
        </p>
      </div>

      <form className="lp-pcForm" onSubmit={enviar} noValidate>
        <fieldset className="lp-pcGrupo">
          <legend>Quem é você</legend>
          <div className="lp-pcChips">
            {QUEM.map((q) => (
              <label key={q}>
                <input type="radio" name="quem" value={q} />
                <span>{q}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="lp-pcGrupo">
          <legend>Quantas empresas você atende</legend>
          <div className="lp-pcChips">
            {CARTEIRA.map((c) => (
              <label key={c}>
                <input type="radio" name="carteira" value={c} />
                <span>{c}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="lp-pcGrupo">
          <legend>
            O que você pode indicar <span className="lp-opcional">(pode marcar mais de um)</span>
          </legend>
          <div className="lp-pcChips">
            {INDICA.map((c) => (
              <label key={c}>
                <input type="checkbox" name="indica" value={c} />
                <span>{c}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {erro && (
          <p role="alert" className="lp-campoErro">
            {erro}
          </p>
        )}
        <button type="submit" className="lp-botao lp-botaoCheio lp-enviar">
          <MessageCircle size={18} aria-hidden="true" /> Falar no WhatsApp <ArrowUpRight size={16} aria-hidden="true" />
        </button>
        <p className="lp-formNota">Abre o WhatsApp <span className="lp-semQuebra">{WHATSAPP_PARCEIRO_FORMATADO}</span> com a mensagem pronta.</p>
      </form>
    </div>
  );
}
