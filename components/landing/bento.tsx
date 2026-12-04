"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BellRing, Check, FileCheck2, MessageCircle } from "lucide-react";
import "./bento.css";

/** Bento de recursos: cada bloco mostra o sistema fazendo a tarefa, em repetição. Parado, cada um já mostra um estado completo. */

const EMPRESAS = [
  { nome: "Papelaria Central", linha: "2 fecham hoje" },
  { nome: "Rede Norte Informática", linha: "1 proposta para aprovar" },
  { nome: "Manutenção Sul", linha: "3 novas do ramo" },
  { nome: "Gráfica Duque", linha: "Proposta enviada" },
];

export function Bento() {
  return (
    <div className="lp-bento" data-entra>
      <article className="lp-bnTile lp-bnLargo" data-cena="pipeline">
        <div className="lp-bnCena lp-bnPipe" aria-hidden="true">
          {["Em análise", "Proposta pronta", "Enviada"].map((c, i) => (
            <div key={c} className="lp-bnCol">
              <span className="lp-bnColNome">{c}</span>
              <div className="lp-bnColCorpo">
                {i === 0 && (
                  <div className="lp-bnCard lp-bnMove">
                    <b>Toner e papel A4</b>
                    <small>Fecha amanhã 10h</small>
                    <span className="lp-bnSelo">
                      <Check size={12} />
                    </span>
                  </div>
                )}
                {i === 0 && (
                  <div className="lp-bnCard">
                    <b>Material de escritório</b>
                    <small>Em 5 dias</small>
                  </div>
                )}
                {i === 1 && (
                  <div className="lp-bnCard">
                    <b>Notebooks</b>
                    <small>Em 3 dias</small>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="lp-bnTexto">
          <h3>Pipeline com prazo</h3>
          <p>Cada proposta anda de fase e o prazo fica à vista.</p>
        </div>
      </article>

      <article className="lp-bnTile lp-bnCurto" data-cena="avisos">
        <div className="lp-bnCena lp-bnAvisos" aria-hidden="true">
          <div className="lp-bnAviso">
            <MessageCircle size={16} />
            <span>
              <b>07:00</b> Chegaram as licitações do seu ramo
            </span>
          </div>
          <div className="lp-bnAviso">
            <FileCheck2 size={16} />
            <span>
              <b>07:12</b> Proposta pronta para aprovar
            </span>
          </div>
          <div className="lp-bnAviso">
            <BellRing size={16} />
            <span>
              <b>Hoje</b> Toner e papel A4 fecha amanhã às 10h
            </span>
          </div>
        </div>
        <div className="lp-bnTexto">
          <h3>Avisos no WhatsApp</h3>
          <p>Às 7h e antes de cada prazo, sem abrir o sistema.</p>
        </div>
      </article>

      <article className="lp-bnTile lp-bnCurto" data-cena="acervo">
        <div className="lp-bnCena lp-bnAcervo" aria-hidden="true">
          {[
            { nome: "Certidão federal", ok: true },
            { nome: "FGTS", ok: false },
            { nome: "Certidão estadual", ok: true },
          ].map((d) => (
            <div key={d.nome} className={`lp-bnDoc ${d.ok ? "" : "lp-bnDocAlvo"}`}>
              <span>{d.nome}</span>
              {d.ok ? (
                <em className="lp-bnChip lp-bnChipOk">Em dia</em>
              ) : (
                <span className="lp-bnChips">
                  <em className="lp-bnChip lp-bnChipAtencao">Vence em 5 dias</em>
                  <em className="lp-bnChip lp-bnChipOk lp-bnChipNovo">Renovada</em>
                </span>
              )}
            </div>
          ))}
        </div>
        <div className="lp-bnTexto">
          <h3>Acervo em dia</h3>
          <p>As certidões da empresa avisam antes de vencer.</p>
        </div>
      </article>

      <article className="lp-bnTile lp-bnLargo" data-cena="empresas">
        <div className="lp-bnCena lp-bnEmpresas" aria-hidden="true">
          <div className="lp-bnSelecao" />
          {EMPRESAS.map((e) => (
            <div key={e.nome} className="lp-bnEmpresa">
              <span className="lp-bnInicial">{e.nome.charAt(0)}</span>
              <span>
                <b>{e.nome}</b>
                <small>{e.linha}</small>
              </span>
            </div>
          ))}
        </div>
        <div className="lp-bnTexto">
          <h3>Várias empresas, um login</h3>
          <p>O consultor troca de cliente sem trocar de conta.</p>
        </div>
      </article>
    </div>
  );
}

/** Liga os laços do bento: cada bloco roda só enquanto está na tela. Devolve o que desfaz tudo. */
export function ligarBento(raiz: HTMLElement): () => void {
  const tls: gsap.core.Timeline[] = [];
  const gatilhos: ScrollTrigger[] = [];

  const laco = (tile: HTMLElement, montar: (tl: gsap.core.Timeline, tile: HTMLElement) => void) => {
    const tl = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: "power2.out" } });
    montar(tl, tile);
    tls.push(tl);
    gatilhos.push(
      ScrollTrigger.create({
        trigger: tile,
        start: "top 96%",
        end: "bottom 4%",
        onToggle: (st) => {
          if (st.isActive) tl.play();
          else tl.pause();
        },
      }),
    );
  };
  const tile = (nome: string) => raiz.querySelector<HTMLElement>(`[data-cena="${nome}"]`);

  const pipeline = tile("pipeline");
  if (pipeline) {
    laco(pipeline, (tl, t) => {
      const card = t.querySelector<HTMLElement>(".lp-bnMove");
      const selo = t.querySelector<HTMLElement>(".lp-bnSelo");
      const cols = t.querySelectorAll<HTMLElement>(".lp-bnCol");
      if (!card || !selo || cols.length < 3) return;
      const passo = () => cols[1].getBoundingClientRect().left - cols[0].getBoundingClientRect().left;
      tl.set(selo, { autoAlpha: 0, scale: 0.5 })
        .to(card, { x: () => passo(), duration: 0.9, ease: "power3.inOut" }, 1)
        .to(card, { x: () => passo() * 2, duration: 0.9, ease: "power3.inOut" }, 2.6)
        .to(selo, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2.4)" }, 3.5)
        .to(card, { autoAlpha: 0, duration: 0.4, ease: "power1.in" }, 5)
        .set(card, { x: 0 })
        .set(selo, { autoAlpha: 0 })
        .to(card, { autoAlpha: 1, duration: 0.5 }, 5.6)
        .to({}, { duration: 0.4 });
    });
  }

  const avisos = tile("avisos");
  if (avisos) {
    laco(avisos, (tl, t) => {
      const itens = t.querySelectorAll<HTMLElement>(".lp-bnAviso");
      tl.from(itens, { y: 34, autoAlpha: 0, duration: 0.7, stagger: 0.8, ease: "expo.out" })
        .to({}, { duration: 2.2 })
        .to(itens, { y: -18, autoAlpha: 0, duration: 0.45, stagger: 0.12, ease: "power1.in" })
        .to({}, { duration: 0.5 });
    });
  }

  const acervo = tile("acervo");
  if (acervo) {
    laco(acervo, (tl, t) => {
      const alvo = t.querySelector<HTMLElement>(".lp-bnDocAlvo");
      const aviso = t.querySelector<HTMLElement>(".lp-bnChipAtencao");
      const novo = t.querySelector<HTMLElement>(".lp-bnChipNovo");
      if (!alvo || !aviso || !novo) return;
      tl.set(novo, { autoAlpha: 0, scale: 0.8 })
        .to(alvo, { backgroundColor: "rgba(245,126,17,0.16)", duration: 0.5 }, 0.8)
        .to(aviso, { autoAlpha: 0, y: -6, duration: 0.3, ease: "power1.in" }, 1.8)
        .to(novo, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2)" }, 2.0)
        .to(alvo, { backgroundColor: "rgba(245,126,17,0)", duration: 0.6 }, 2.6)
        .to({}, { duration: 1.6 })
        .to(novo, { autoAlpha: 0, duration: 0.3 })
        .set(aviso, { y: 0 })
        .to(aviso, { autoAlpha: 1, duration: 0.4 })
        .to({}, { duration: 0.6 });
    });
  }

  const empresas = tile("empresas");
  if (empresas) {
    laco(empresas, (tl, t) => {
      const barra = t.querySelector<HTMLElement>(".lp-bnSelecao");
      const linhas = t.querySelectorAll<HTMLElement>(".lp-bnEmpresa");
      if (!barra || linhas.length < 4) return;
      const alvo = (i: number) => linhas[i].offsetTop - linhas[0].offsetTop;
      tl.to({}, { duration: 1.2 })
        .to(barra, { y: () => alvo(1), duration: 0.6, ease: "power3.inOut" })
        .to({}, { duration: 1 })
        .to(barra, { y: () => alvo(2), duration: 0.6, ease: "power3.inOut" })
        .to({}, { duration: 1 })
        .to(barra, { y: () => alvo(3), duration: 0.6, ease: "power3.inOut" })
        .to({}, { duration: 1 })
        .to(barra, { y: 0, duration: 0.8, ease: "power3.inOut" });
    });
  }

  return () => {
    gatilhos.forEach((g) => g.kill());
    tls.forEach((tl) => tl.kill());
  };
}
