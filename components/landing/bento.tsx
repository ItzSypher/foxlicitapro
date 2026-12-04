"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check, Landmark, Newspaper, Plug, TriangleAlert } from "lucide-react";
import "./bento.css";

/** Bento de recursos: cada bloco mostra o sistema fazendo a tarefa, em repetição. Parado, cada um já mostra um estado completo.
    Todas as cenas têm a mesma altura (bento.css) e linhas de uma só linha de texto, para nada ficar fora do quadro. */

const PEGADINHAS = [
  { texto: "Visita técnica obrigatória", chip: "Prazo curto" },
  { texto: "Atestado em até 48 horas", chip: "Pegadinha" },
  { texto: "Garantia de 5% na assinatura", chip: "Custo extra" },
];

const FORNECEDORES = [
  { nome: "Distribuidora Alfa", preco: "R$ 118,00", melhor: false },
  { nome: "Papel & Cia", preco: "R$ 109,50", melhor: true },
  { nome: "Atacado Sul", preco: "R$ 112,90", melhor: false },
];

const FONTES = [
  { nome: "PNCP", chip: "Consulta por API", icone: Landmark },
  { nome: "Principais portais de licitação", chip: "Integração", icone: Plug },
  { nome: "Diários oficiais e prefeituras", chip: "Lidos todo dia", icone: Newspaper },
];

export function Bento() {
  return (
    <div className="lp-bento" data-entra>
      <article className="lp-bnTile lp-bnLargo" data-cena="edital">
        <div className="lp-bnCena lp-bnLista" aria-hidden="true">
          <p className="lp-bnCabeca">Edital de exemplo · pregão eletrônico</p>
          {PEGADINHAS.map((p) => (
            <div key={p.texto} className="lp-bnLinha lp-bnPeg">
              <i className="lp-bnBrilho" />
              <TriangleAlert size={16} />
              <span className="lp-bnTxt">{p.texto}</span>
              <em className="lp-bnChip lp-bnChipAtencao lp-bnPegChip">{p.chip}</em>
            </div>
          ))}
        </div>
        <div className="lp-bnTexto">
          <h3>Lê o edital e acha as pegadinhas</h3>
          <p>Prazo escondido, exigência cara, documento em horário apertado: tudo marcado antes de você decidir.</p>
        </div>
      </article>

      <article className="lp-bnTile lp-bnCurto" data-cena="fornecedores">
        <div className="lp-bnCena lp-bnLista" aria-hidden="true">
          <p className="lp-bnCabeca">Toner e papel A4 · fornecedores</p>
          {FORNECEDORES.map((f) => (
            <div key={f.nome} className={`lp-bnLinha lp-bnForn ${f.melhor ? "lp-bnMelhor" : ""}`}>
              <i className="lp-bnBrilho" />
              <span className="lp-bnTxt">{f.nome}</span>
              <b>{f.preco}</b>
              {f.melhor && <em className="lp-bnChip lp-bnChipOk lp-bnMelhorChip">Menor</em>}
            </div>
          ))}
        </div>
        <div className="lp-bnTexto">
          <h3>Junta os fornecedores</h3>
          <p>Os preços de cada item lado a lado, com o menor à vista.</p>
        </div>
      </article>

      <article className="lp-bnTile lp-bnCurto" data-cena="cnpj">
        <div className="lp-bnCena lp-bnLista" aria-hidden="true">
          <p className="lp-bnCabeca">O que o edital pede × o seu CNPJ</p>
          {[
            { nome: "Atestado de capacidade", ok: true },
            { nome: "Certidão federal", ok: true },
            { nome: "FGTS", ok: false },
          ].map((d) => (
            <div key={d.nome} className={`lp-bnLinha ${d.ok ? "" : "lp-bnDocAlvo"}`}>
              <i className="lp-bnBrilho" />
              <span className="lp-bnTxt">{d.nome}</span>
              {d.ok ? (
                <em className="lp-bnChip lp-bnChipOk">Bate</em>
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
          <h3>Confere com o seu CNPJ</h3>
          <p>Vê o que bate com a sua empresa e avisa o que falta ou vai vencer.</p>
        </div>
      </article>

      <article className="lp-bnTile lp-bnLargo" data-cena="portais">
        <div className="lp-bnCena lp-bnLista" aria-hidden="true">
          <p className="lp-bnCabeca">
            Radar do seu ramo <em className="lp-bnChip lp-bnChipOk lp-bnRadarChip">Atualizado às 7h</em>
          </p>
          {FONTES.map((f) => {
            const Icone = f.icone;
            return (
              <div key={f.nome} className="lp-bnLinha lp-bnFonte">
                <i className="lp-bnBrilho" />
                <Icone size={16} />
                <span className="lp-bnTxt">{f.nome}</span>
                <em className="lp-bnChip lp-bnChipNeutro">{f.chip}</em>
              </div>
            );
          })}
        </div>
        <div className="lp-bnTexto">
          <h3>Os principais portais, mais o PNCP</h3>
          <p>Temos integração com os principais portais de licitação e consultamos o PNCP direto por API.</p>
        </div>
      </article>

      <article className="lp-bnTile lp-bnLargo" data-cena="bot">
        <div className="lp-bnCena lp-bnChat" aria-hidden="true">
          <p className="lp-bnBalao lp-bnEu">Ficha do pregão de toner</p>
          <p className="lp-bnBalao lp-bnBot">Pede atestado e certidão. Falta o balanço.</p>
          <p className="lp-bnBalao lp-bnEu">Aprovar a proposta</p>
          <p className="lp-bnBalao lp-bnBot">
            <Check size={14} /> Aprovada. O prazo já está no Pipeline.
          </p>
        </div>
        <div className="lp-bnTexto">
          <h3>Um bot de WhatsApp que recebe as suas mensagens</h3>
          <p>Peça a ficha, aprove a proposta ou tire uma dúvida por ali, a qualquer hora, sem abrir o sistema.</p>
        </div>
      </article>

      <article className="lp-bnTile lp-bnCurto" data-cena="pipeline">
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
  const todos = <T extends Element>(t: HTMLElement, seletor: string) => Array.from(t.querySelectorAll<T>(seletor));

  // Edital: o brilho passa por cada exigência e o aviso aparece nela.
  const edital = tile("edital");
  if (edital) {
    laco(edital, (tl, t) => {
      const linhas = todos<HTMLElement>(t, ".lp-bnPeg");
      const brilhos = linhas.map((l) => l.querySelector<HTMLElement>(".lp-bnBrilho"));
      const chips = todos<HTMLElement>(t, ".lp-bnPegChip");
      tl.set(chips, { autoAlpha: 0, scale: 0.8 });
      linhas.forEach((_, i) => {
        const b = brilhos[i];
        if (b) tl.to(b, { opacity: 1, duration: 0.35 }, 0.8 + i * 1.1).to(b, { opacity: 0.35, duration: 0.5 }, 1.5 + i * 1.1);
        tl.to(chips[i], { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, 1 + i * 1.1);
      });
      tl.to({}, { duration: 1.6 })
        .to(chips, { autoAlpha: 0, duration: 0.4 })
        .to(brilhos.filter((b): b is HTMLElement => !!b), { opacity: 0, duration: 0.4 }, "<")
        .to({}, { duration: 0.5 });
    });
  }

  // Fornecedores: compara um a um e fica no menor preço.
  const forn = tile("fornecedores");
  if (forn) {
    laco(forn, (tl, t) => {
      const linhas = todos<HTMLElement>(t, ".lp-bnForn");
      const brilhos = linhas.map((l) => l.querySelector<HTMLElement>(".lp-bnBrilho"));
      const chip = t.querySelector<HTMLElement>(".lp-bnMelhorChip");
      const melhor = linhas.findIndex((l) => l.classList.contains("lp-bnMelhor"));
      if (!chip || melhor < 0) return;
      tl.set(chip, { autoAlpha: 0, scale: 0.8 }).from(linhas, { y: 24, autoAlpha: 0, duration: 0.55, stagger: 0.18, ease: "expo.out" });
      linhas.forEach((_, i) => {
        const b = brilhos[i];
        if (!b) return;
        tl.to(b, { opacity: 0.7, duration: 0.25 }, 1.2 + i * 0.5);
        if (i !== melhor) tl.to(b, { opacity: 0, duration: 0.3 }, 1.55 + i * 0.5);
      });
      tl.to(chip, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, 2.9)
        .to({}, { duration: 1.6 })
        .to(linhas, { autoAlpha: 0, y: -14, duration: 0.4, stagger: 0.08, ease: "power1.in" })
        .set(brilhos.filter((b): b is HTMLElement => !!b), { opacity: 0 })
        .set(chip, { autoAlpha: 0 })
        .to({}, { duration: 0.4 });
    });
  }

  // CNPJ: a certidão que vencia é renovada.
  const cnpj = tile("cnpj");
  if (cnpj) {
    laco(cnpj, (tl, t) => {
      const alvo = t.querySelector<HTMLElement>(".lp-bnDocAlvo");
      const brilho = alvo?.querySelector<HTMLElement>(".lp-bnBrilho");
      const aviso = t.querySelector<HTMLElement>(".lp-bnChipAtencao");
      const novo = t.querySelector<HTMLElement>(".lp-bnChipNovo");
      if (!brilho || !aviso || !novo) return;
      tl.set(novo, { autoAlpha: 0, scale: 0.8 })
        .to(brilho, { opacity: 1, duration: 0.5 }, 0.8)
        .to(aviso, { autoAlpha: 0, y: -6, duration: 0.3, ease: "power1.in" }, 1.8)
        .to(novo, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2)" }, 2.0)
        .to(brilho, { opacity: 0, duration: 0.6 }, 2.6)
        .to({}, { duration: 1.6 })
        .to(novo, { autoAlpha: 0, duration: 0.3 })
        .set(aviso, { y: 0 })
        .to(aviso, { autoAlpha: 1, duration: 0.4 })
        .to({}, { duration: 0.6 });
    });
  }

  // Portais: cada fonte é consultada e o radar fecha atualizado.
  const portais = tile("portais");
  if (portais) {
    laco(portais, (tl, t) => {
      const linhas = todos<HTMLElement>(t, ".lp-bnFonte");
      const brilhos = linhas.map((l) => l.querySelector<HTMLElement>(".lp-bnBrilho"));
      const radar = t.querySelector<HTMLElement>(".lp-bnRadarChip");
      if (!radar) return;
      tl.set(radar, { autoAlpha: 0, scale: 0.8 });
      linhas.forEach((_, i) => {
        const b = brilhos[i];
        if (b) tl.to(b, { opacity: 1, duration: 0.3 }, 0.7 + i * 0.8).to(b, { opacity: 0, duration: 0.5 }, 1.2 + i * 0.8);
      });
      tl.to(radar, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2)" }, 3.2)
        .to({}, { duration: 2 })
        .to(radar, { autoAlpha: 0, duration: 0.3 })
        .to({}, { duration: 0.5 });
    });
  }

  // Bot: a conversa acontece em sequência e some para recomeçar.
  const bot = tile("bot");
  if (bot) {
    laco(bot, (tl, t) => {
      const baloes = todos<HTMLElement>(t, ".lp-bnBalao");
      tl.from(baloes, { y: 18, autoAlpha: 0, scale: 0.96, duration: 0.5, stagger: 1.1, ease: "expo.out" })
        .to({}, { duration: 2.4 })
        .to(baloes, { y: -10, autoAlpha: 0, duration: 0.4, stagger: 0.08, ease: "power1.in" })
        .to({}, { duration: 0.5 });
    });
  }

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

  return () => {
    gatilhos.forEach((g) => g.kill());
    tls.forEach((tl) => tl.kill());
  };
}
