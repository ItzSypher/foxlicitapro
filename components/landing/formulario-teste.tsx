"use client";

import { useActionState, useEffect, useRef } from "react";
import { ArrowRight, CheckCircle2, MessageCircle } from "lucide-react";
import { pedirTeste, type EstadoPedido } from "./actions";
import { UFS } from "@/core/pedido-teste";

const INICIAL: EstadoPedido = { fase: "inicio" };

function Erro({ id, texto }: { id: string; texto?: string }) {
  return texto ? (
    <p id={id} className="lp-campoErro">
      {texto}
    </p>
  ) : null;
}

/** Formulário de pedido de teste. O perfil vem dos cartões de plano; o WhatsApp pode vir do campo do topo. */
export function FormularioTeste({ perfil, whatsappInicial }: { perfil: "empresa" | "consultor"; whatsappInicial?: string }) {
  const [estado, enviar, enviando] = useActionState(pedirTeste, INICIAL);
  const aberto = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (aberto.current) aberto.current.value = String(Date.now());
  }, []);

  if (estado.fase === "enviado" || estado.fase === "concluir") {
    const enviado = estado.fase === "enviado";
    return (
      <div className="lp-formPronto" role="status">
        <CheckCircle2 size={32} aria-hidden="true" />
        <h3>{enviado ? "Pedido recebido." : "Falta um toque."}</h3>
        <p>
          {enviado
            ? "A Fox chama você no WhatsApp para liberar o teste. Se quiser adiantar, mande a mensagem agora."
            : "Envie a mensagem pronta no WhatsApp da Fox para concluir o pedido. Os seus dados já estão nela."}
        </p>
        <a className="lp-botao lp-botaoCheio" href={estado.whatsapp} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={18} aria-hidden="true" />
          {enviado ? "Falar no WhatsApp" : "Enviar no WhatsApp"}
        </a>
      </div>
    );
  }

  const erros = estado.fase === "erro" ? estado.erros : {};
  const geral = estado.fase === "erro" ? estado.geral : undefined;
  const v = estado.fase === "erro" ? estado.valores : undefined;
  const perfilMarcado = v?.perfil === "consultor" || v?.perfil === "empresa" ? v.perfil : perfil;

  return (
    <form key={estado.fase === "erro" ? estado.tentativa : 0} action={enviar} className="lp-form" noValidate>
      <input ref={aberto} type="hidden" name="aberto" defaultValue="0" />
      <div className="lp-armadilha" aria-hidden="true">
        <label htmlFor="pedido-site">Deixe em branco</label>
        <input id="pedido-site" name="site" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset className="lp-perfil">
        <legend>Você é</legend>
        <label>
          <input type="radio" name="perfil" value="empresa" defaultChecked={perfilMarcado === "empresa"} />
          <span>Empresa ou MEI</span>
        </label>
        <label>
          <input type="radio" name="perfil" value="consultor" defaultChecked={perfilMarcado === "consultor"} />
          <span>Consultor ou analista</span>
        </label>
      </fieldset>

      <div className="lp-campos">
        <div className="lp-campo">
          <label htmlFor="pedido-nome">Seu nome</label>
          <input
            id="pedido-nome"
            name="nome"
            defaultValue={v?.nome}
            autoComplete="name"
            required
            maxLength={80}
            aria-invalid={erros.nome ? true : undefined}
            aria-describedby={erros.nome ? "erro-nome" : undefined}
          />
          <Erro id="erro-nome" texto={erros.nome} />
        </div>
        <div className="lp-campo">
          <label htmlFor="pedido-zap">WhatsApp com DDD</label>
          <input
            id="pedido-zap"
            name="whatsapp"
            defaultValue={v?.whatsapp ?? whatsappInicial}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="21 99999-0000"
            required
            aria-invalid={erros.whatsapp ? true : undefined}
            aria-describedby={erros.whatsapp ? "erro-zap" : undefined}
          />
          <Erro id="erro-zap" texto={erros.whatsapp} />
        </div>
        <div className="lp-campo">
          <label htmlFor="pedido-empresa">Empresa</label>
          <input
            id="pedido-empresa"
            name="empresa"
            defaultValue={v?.empresa}
            autoComplete="organization"
            required
            maxLength={120}
            aria-invalid={erros.empresa ? true : undefined}
            aria-describedby={erros.empresa ? "erro-empresa" : undefined}
          />
          <Erro id="erro-empresa" texto={erros.empresa} />
        </div>
        <div className="lp-campo">
          <label htmlFor="pedido-cnpj">
            CNPJ <span className="lp-opcional">(opcional)</span>
          </label>
          <input
            id="pedido-cnpj"
            name="cnpj"
            defaultValue={v?.cnpj}
            inputMode="numeric"
            placeholder="00.000.000/0000-00"
            maxLength={18}
            aria-invalid={erros.cnpj ? true : undefined}
            aria-describedby={erros.cnpj ? "erro-cnpj" : undefined}
          />
          <Erro id="erro-cnpj" texto={erros.cnpj} />
        </div>
        <div className="lp-campo lp-campoLargo">
          <label htmlFor="pedido-ramo">O que a empresa mais vende</label>
          <input
            id="pedido-ramo"
            name="ramo"
            defaultValue={v?.ramo}
            placeholder="Ex.: papel, toner e material de escritório"
            required
            maxLength={160}
            aria-invalid={erros.ramo ? true : undefined}
            aria-describedby={erros.ramo ? "erro-ramo" : undefined}
          />
          <Erro id="erro-ramo" texto={erros.ramo} />
        </div>
      </div>

      <fieldset className="lp-ufs">
        <legend>Estados onde entrega</legend>
        <div>
          {UFS.map((uf) => (
            <label key={uf}>
              <input type="checkbox" name="estados" value={uf} defaultChecked={v?.estados.includes(uf)} />
              <span>{uf}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {geral ? (
        <p className="lp-campoErro" role="alert">
          {geral}
        </p>
      ) : null}

      <button type="submit" className="lp-botao lp-botaoCheio lp-enviar" disabled={enviando}>
        {enviando ? "Enviando…" : "Pedir teste grátis"}
        {enviando ? null : <ArrowRight size={18} aria-hidden="true" />}
      </button>
      <p className="lp-formNota">Sem taxa de implantação. A Fox chama você no WhatsApp para liberar o acesso.</p>
    </form>
  );
}
