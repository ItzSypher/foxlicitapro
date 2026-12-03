"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, Check, MessageCircle, Minus, Plus, X } from "lucide-react";
import "./landing.css";
import {
  ContagemPrazo,
  ContaVale,
  FichaEdital,
  FontesConsultadas,
  MensagemZap,
  MinhasEmpresas,
  PainelSistema,
  ResumoResultados,
  SeloPrazo,
  SeloVeredito,
} from "./telas";
import { FormularioTeste } from "./formulario-teste";
import { linkWhatsappFox } from "./contato";

const ZAP_REVENDA = linkWhatsappFox("Olá! Tenho carteira de clientes e quero saber da revenda do FoxLicita Pro.");
const ZAP_CONTATO = linkWhatsappFox("Olá! Quero saber mais sobre o FoxLicita Pro.");

const SOZINHO = [
  "Entrar todo dia e ler centenas de avisos",
  "Só o que aparece no portal federal",
  "Ler o edital inteiro para saber o que pedem",
  "Descobrir na véspera se dá lucro",
  "Montar a proposta do zero, na pressa",
  "Lembrar do prazo quando já passou",
];

const COM_FOX = [
  "Às 7h a lista do seu ramo chega no WhatsApp, com nota de 0 a 100",
  "Também diários oficiais, portais dos estados e sites de prefeituras",
  "Ficha do edital: o que exigem, o que você tem e o que falta",
  "Conta de sobra, margem e preço mínimo antes de decidir",
  "Proposta com os dados e a assinatura da empresa, aprovada com um toque",
  "Aviso 24 h e 2 h antes, para quem vai enviar",
];

const PASSOS = [
  { titulo: "O Radar acha", texto: "Às 7h, as licitações abertas do seu ramo nos estados que você atende, com nota de 0 a 100." },
  { titulo: "A ficha resume", texto: "Em um minuto: o que o edital exige, o que a empresa já tem guardado e o que falta." },
  { titulo: "A conta decide", texto: "Com o seu custo: o que sobra, a margem e o menor preço sem prejuízo." },
  { titulo: "Você aprova", texto: "A proposta chega no WhatsApp com os dados da empresa. Um toque e o Pipeline acompanha." },
];

const PLANOS: {
  nome: string;
  valor: string;
  nota: string;
  itens: string[];
  perfil: "empresa" | "consultor";
  acao: string;
  destaque?: boolean;
}[] = [
  {
    nome: "Teste",
    valor: "Grátis",
    nota: "com o seu CNPJ, sem cartão",
    itens: ["Radar do seu ramo e estados", "Ficha do edital e conta de lucro", "Uma proposta feita junto com a Fox"],
    perfil: "empresa",
    acao: "Pedir teste",
  },
  {
    nome: "Empresa ou MEI",
    valor: "Por usuário",
    nota: "valor mensal na proposta comercial",
    itens: [
      "Começa com 1 usuário por CNPJ",
      "Radar, Pipeline e propostas",
      "Avisos no WhatsApp às 7h e antes do prazo",
      "Resultados do mês e acervo de documentos",
      "Sem taxa de implantação",
    ],
    perfil: "empresa",
    acao: "Quero para a minha empresa",
    destaque: true,
  },
  {
    nome: "Consultor ou analista",
    valor: "Várias empresas",
    nota: "um login para a carteira inteira",
    itens: ["Tela Minhas empresas", "Cada cliente com o seu Radar", "O dono aprova pelo WhatsApp dele"],
    perfil: "consultor",
    acao: "Quero para a minha carteira",
  },
];

const PERGUNTAS = [
  {
    p: "Quanto custa?",
    r: "A cobrança é por usuário, por mês, e cada CNPJ começa com 1 usuário. Não há taxa de implantação. O valor vem na proposta comercial, depois de a Fox entender o seu ramo.",
  },
  {
    p: "Como funciona o teste?",
    r: "Você preenche o pedido, a Fox cadastra a sua empresa com o ramo e os estados, e no dia seguinte às 7h a primeira lista já chega. A primeira proposta é feita junto com você.",
  },
  {
    p: "De onde vêm as licitações?",
    r: "Do PNCP, o portal nacional, e também de diários oficiais, portais de compras dos estados e sites de prefeituras. A partir de abril de 2027 as prefeituras pequenas também passam a publicar no PNCP.",
  },
  {
    p: "Nunca vendi para o governo. Serve para mim?",
    r: "Serve. A dispensa é o começo mais simples: menos documentos e decisão rápida. O Radar coloca essas na frente, e a ficha mostra o que falta antes de você se comprometer.",
  },
  {
    p: "Posso ter mais pessoas na conta?",
    r: "Pode. Cada pessoa tem o próprio acesso e vê só a sua empresa. O dono pode só aprovar pelo WhatsApp enquanto o gestor ou o consultor opera.",
  },
  {
    p: "Meus dados ficam seguros?",
    r: "Cada empresa só vê os próprios dados. CPF, RG e dados bancários só aparecem dentro da proposta, e você pode pedir a exportação ou a exclusão a qualquer momento.",
  },
];

function Raposa({ tamanho, className }: { tamanho: number; className?: string }) {
  return (
    <Image
      src="/raposa.svg"
      alt=""
      width={tamanho}
      height={Math.round((tamanho * 254) / 249)}
      unoptimized
      priority
      className={className}
    />
  );
}


const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

/** Números que contam de zero até o valor do texto. Devolve o que desfaz a contagem (o texto final volta). */
function contar(alvos: ArrayLike<Element>, extra: gsap.TweenVars): (() => void)[] {
  return Array.from(alvos).map((el) => {
    const alvo = el as HTMLElement;
    const final = alvo.textContent ?? "";
    const fim = Number(alvo.dataset.conta);
    const pre = alvo.dataset.prefixo ?? "";
    const suf = alvo.dataset.sufixo ?? "";
    const moeda = alvo.dataset.moeda !== undefined;
    const o = { v: 0 };
    const pintar = () => {
      const n = Math.round(o.v);
      alvo.textContent = moeda ? BRL.format(n) : `${pre}${n}${suf}`;
    };
    pintar();
    const tween = gsap.to(o, { v: fim, duration: 1.5, ease: "expo.out", onUpdate: pintar, ...extra });
    return () => {
      tween.kill();
      alvo.textContent = final;
    };
  });
}

/** Título em linhas: cada linha tem máscara própria para subir sem aparecer antes. */
function Titulo({ id, linhas }: { id: string; linhas: [string, string] }) {
  return (
    <h2 id={id} className="lp-linhas">
      <span className="lp-linha">
        <span>{linhas[0]}</span>
      </span>
      <span className="lp-linha lp-linhaLaranja">
        <span>{linhas[1]}</span>
      </span>
    </h2>
  );
}

/** Tela de carregamento curta: a raposa acende sob o facho e some sozinha (só CSS, nunca trava). */
function Carga() {
  return (
    <div className="lp-carga" aria-hidden="true">
      <span className="lp-cargaFacho" />
      <Raposa tamanho={64} className="lp-cargaRaposa" />
    </div>
  );
}

/** Luz que segue o ponteiro dentro dos cartões iluminados. */
function seguirLuz(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--lx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--ly", `${e.clientY - r.top}px`);
}

export function Landing() {
  const raiz = useRef<HTMLDivElement>(null);
  const [custo, setCusto] = useState(12800);
  const [perfil, setPerfil] = useState<"empresa" | "consultor">("empresa");
  const [zapTopo, setZapTopo] = useState("");
  const [aberta, setAberta] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    // Em tela larga o painel fica livre no palco; no celular ele divide a coluna com os
    // cartões e a inclinação 3D invadiria os vizinhos.
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1181px)", () => {
      // Momento principal: o painel do sistema sobe e se endireita sob o facho de luz.
      gsap.fromTo(
        ".lp-palco",
        { rotateX: 18, scale: 0.94, y: 24 },
        {
          rotateX: 0,
          scale: 1,
          y: 0,
          ease: "none",
          scrollTrigger: { trigger: ".lp-topo", start: "top top", end: "bottom 40%", scrub: true },
        },
      );
      // Cada fragmento flutua na sua profundidade.
      gsap.utils.toArray<HTMLElement>("[data-profundidade]").forEach((el) => {
        const p = Number(el.dataset.profundidade);
        gsap.to(el, {
          y: -p,
          ease: "none",
          scrollTrigger: { trigger: ".lp-topo", start: "top top", end: "bottom top", scrub: true },
        });
      });
    });
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const limpar: (() => void)[] = [];
      const FIM = "transform,opacity";

      // Primeira tela: o CSS cuida da entrada (sem esperar o JS); aqui só os números contam, depois da tela de carregamento.
      limpar.push(...contar(document.querySelectorAll(".lp-painelNumeros [data-conta]"), { delay: 1.45 }));
      limpar.push(...contar(document.querySelectorAll(".lp-fatos [data-conta]"), { delay: 0.2, scrollTrigger: { trigger: ".lp-fatos", start: "top 92%", once: true } }));

      // Títulos: cada linha sobe por trás de uma máscara; o texto de apoio vem logo depois.
      gsap.utils.toArray<HTMLElement>("h2.lp-linhas").forEach((h) => {
        const dono = h.closest(".lp-cabeca, .lp-chamadaTexto");
        const resto = dono ? Array.from(dono.children).filter((c) => c !== h) : [];
        const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: "top 88%", once: true } });
        tl.from(h.querySelectorAll(".lp-linha > span"), { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.12, clearProps: "transform" });
        if (resto.length) tl.from(resto, { y: 28, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.1, clearProps: FIM }, 0.3);
      });

      // Grupos: os filhos entram em escada, visíveis de verdade (sobem, crescem e acendem).
      gsap.utils.toArray<HTMLElement>("[data-entra]").forEach((grupo) => {
        gsap.from(grupo.children, {
          y: 56,
          scale: 0.97,
          opacity: 0,
          duration: 1,
          stagger: 0.11,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: grupo, start: "top 86%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-solo]").forEach((el) => {
        gsap.from(el, {
          y: 56,
          scale: 0.98,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // Formulário: os campos entram um a um depois do cartão.
      const campos = gsap.utils.toArray<HTMLElement>(".lp-formCaixa .lp-form > *");
      if (campos.length) {
        gsap.from(campos, {
          y: 22,
          opacity: 0,
          duration: 0.8,
          stagger: 0.07,
          delay: 0.3,
          ease: "expo.out",
          clearProps: FIM,
          scrollTrigger: { trigger: ".lp-formCaixa", start: "top 85%", once: true },
        });
      }

      // Fragmentos do sistema fora da primeira tela "ligam" quando chegam à vista.
      gsap.utils.toArray<HTMLElement>("[data-ui]").forEach((tela) => {
        if (tela.closest(".lp-topo")) return;
        const barras = Array.from(tela.querySelectorAll(".lp-barras span, .lp-resultadoPar i"));
        const linhas = Array.from(tela.querySelectorAll(".lp-ficha li, .lp-fontes li, .lp-empresas li, .lp-contaLinhas > div"));
        const luzes = Array.from(tela.querySelectorAll(".lp-fonteLuz"));
        const medidor = Array.from(tela.querySelectorAll(".lp-contaMedidor span"));
        const zap = Array.from(tela.querySelectorAll(".lp-zapBalao, .lp-zapBotoes span"));
        const selos = Array.from(tela.querySelectorAll(".lp-veredito, .lp-contagemRelogio"));
        const tl = gsap.timeline({ delay: 0.3, scrollTrigger: { trigger: tela, start: "top 88%", once: true } });
        if (barras.length) tl.from(barras, { scaleY: 0, transformOrigin: "50% 100%", duration: 1, ease: "expo.out", stagger: 0.09, clearProps: "transform" }, 0);
        if (linhas.length) tl.from(linhas, { opacity: 0, x: -20, duration: 0.7, ease: "expo.out", stagger: 0.1, clearProps: FIM }, 0.1);
        if (luzes.length) tl.from(luzes, { scale: 0, duration: 0.6, ease: "expo.out", stagger: 0.12, clearProps: "transform" }, 0.2);
        if (medidor.length) tl.from(medidor, { scaleX: 0, transformOrigin: "0 50%", duration: 1.1, ease: "expo.out", clearProps: "transform" }, 0.2);
        if (zap.length) tl.from(zap, { opacity: 0, y: 14, scale: 0.96, duration: 0.7, ease: "expo.out", stagger: 0.18, clearProps: FIM }, 0);
        if (selos.length) tl.from(selos, { opacity: 0, scale: 0.8, duration: 0.7, ease: "expo.out", clearProps: FIM }, 0.25);
        limpar.push(...contar(tela.querySelectorAll("[data-conta]"), { delay: 0.3, scrollTrigger: { trigger: tela, start: "top 88%", once: true } }));
      });

      // Os quatro passos acendem em ordem, com a linha de progresso.
      const passos = gsap.utils.toArray<HTMLElement>(".lp-passo");
      gsap.fromTo(
        ".lp-passosLinha i",
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".lp-passos",
            start: "top 70%",
            end: "bottom 60%",
            scrub: true,
            onUpdate: (st) => {
              const ativos = Math.min(passos.length, Math.floor(st.progress * passos.length + 0.25));
              passos.forEach((el, i) => el.classList.toggle("lp-passoAceso", i < ativos));
            },
          },
        },
      );

      return () => limpar.forEach((f) => f());
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      document.querySelectorAll(".lp-passo").forEach((el) => el.classList.add("lp-passoAceso"));
    });
    return () => mm.revert();
  }, []);

  function irParaTeste(p: "empresa" | "consultor") {
    setPerfil(p);
    document.getElementById("teste")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function enviarTopo(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const valor = new FormData(e.currentTarget).get("whatsapp");
    setZapTopo(typeof valor === "string" ? valor.slice(0, 20) : "");
    irParaTeste("empresa");
    window.setTimeout(() => document.getElementById("pedido-nome")?.focus({ preventScroll: true }), 600);
  }

  return (
    <div ref={raiz} className="lp">
      <Carga />
      <a href="#teste" className="lp-pular">
        Ir para o pedido de teste
      </a>

      <header className="lp-nav">
        <Link href="/" className="lp-marcaNav" aria-label="FoxLicita Pro, início">
          <Raposa tamanho={24} />
          <span>
            FoxLicita <em>Pro</em>
          </span>
        </Link>
        <nav aria-label="Seções" className="lp-navLinks">
          <a href="#portal">O portal</a>
          <a href="#modulos">Módulos</a>
          <a href="#como-funciona">Como funciona</a>
          <a href="#planos">Planos</a>
          <a href="#perguntas">Perguntas</a>
        </nav>
        <div className="lp-navAcoes">
          <Link href="/login" className="lp-entrar">
            Entrar
          </Link>
          <a href="#teste" className="lp-botao lp-botaoCheio lp-botaoPequeno">
            Pedir teste <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>
      </header>

      <main>
        {/* 1. Topo: facho de luz, painel do sistema e fragmentos */}
        <section className="lp-topo" aria-labelledby="lp-titulo">
          <div className="lp-topoPainel">
            <div className="lp-facho" aria-hidden="true">
              <span className="lp-fachoNucleo" />
            </div>
            <div className="lp-topoTexto">
              <h1 id="lp-titulo" className="lp-linhas">
                <span className="lp-linha">
                  <span style={{ "--i": 0 } as CSSProperties}>Licitação do seu ramo,</span>
                </span>
                <span className="lp-linha lp-linhaLaranja">
                  <span style={{ "--i": 1 } as CSSProperties}>com a proposta pronta.</span>
                </span>
              </h1>
              <p className="lp-topoApoio">
                Para pequenas empresas e MEIs que vendem ao governo. Todo dia às 7h o FoxLicita lê os portais, diz se cada
                licitação vale a pena e deixa a proposta pronta para você aprovar no WhatsApp.
              </p>
              <form className="lp-topoForm" onSubmit={enviarTopo}>
                <label htmlFor="topo-zap" className="lp-somenteLeitor">
                  Seu WhatsApp com DDD
                </label>
                <MessageCircle size={18} aria-hidden="true" className="lp-topoFormIcone" />
                <input id="topo-zap" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="Seu WhatsApp com DDD" />
                <button type="submit" className="lp-botao lp-botaoCheio">
                  Pedir teste grátis <ArrowRight size={16} aria-hidden="true" />
                </button>
              </form>
              <p className="lp-topoNota">Sem taxa de implantação · a Fox chama você no WhatsApp</p>
            </div>

            <div className="lp-palcoCena">
              <div className="lp-flutua lp-flutuaA" data-profundidade="70">
                <MensagemZap />
              </div>
              <div className="lp-flutua lp-flutuaB" data-profundidade="110">
                <SeloVeredito />
              </div>
              <div className="lp-flutua lp-flutuaC" data-profundidade="40">
                <SeloPrazo />
              </div>
              <div className="lp-flutua lp-flutuaD" data-profundidade="90">
                <FichaEdital />
              </div>
              <figure className="lp-palco">
                <PainelSistema />
                <figcaption>Exemplo com dados fictícios</figcaption>
              </figure>
            </div>
            <div className="lp-horizonte" aria-hidden="true" />
          </div>

          <dl className="lp-fatos" data-entra>
            <div>
              <dt>lista do ramo no WhatsApp</dt>
              <dd data-conta="7" data-sufixo="h">7h</dd>
            </div>
            <div>
              <dt>nota de cada licitação</dt>
              <dd data-conta="100" data-prefixo="0–">0–100</dd>
            </div>
            <div>
              <dt>avisos antes do prazo</dt>
              <dd>24 h e 2 h</dd>
            </div>
            <div>
              <dt>taxa de implantação</dt>
              <dd>R$ 0</dd>
            </div>
          </dl>
        </section>

        {/* 2. O portal sozinho x com o FoxLicita */}
        <section id="portal" className="lp-secao" aria-labelledby="lp-portal">
          <div className="lp-largura">
            <div className="lp-cabeca">
              <Titulo id="lp-portal" linhas={["O portal é grátis.", "O trabalho, não."]} />
              <p>
                O portal do governo mostra tudo, para todo mundo. Achar o que é do seu ramo, ler o edital, fazer a conta e montar a
                proposta continua com você. O FoxLicita faz esse trabalho, e você decide.
              </p>
            </div>
            <div className="lp-versus" data-entra>
              <article className="lp-cartao lp-cartaoApagado">
                <h3>Sozinho no portal</h3>
                <ul>
                  {SOZINHO.map((t) => (
                    <li key={t}>
                      <X size={16} aria-hidden="true" /> {t}
                    </li>
                  ))}
                </ul>
              </article>
              <article className="lp-cartao lp-cartaoAceso lp-luzBaixo" onPointerMove={seguirLuz}>
                <h3>
                  <Raposa tamanho={18} /> Com o FoxLicita
                </h3>
                <ul>
                  {COM_FOX.map((t) => (
                    <li key={t}>
                      <Check size={16} aria-hidden="true" /> {t}
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* 3. Módulos em bento iluminado */}
        <section id="modulos" className="lp-secao" aria-labelledby="lp-modulos">
          <div className="lp-largura">
            <div className="lp-cabeca lp-cabecaCentro">
              <Titulo id="lp-modulos" linhas={["Do aviso ao contrato,", "num só lugar."]} />
            </div>
            <div className="lp-bento" data-entra>
              <article className="lp-cartao lp-luzBaixo lp-bentoConta" onPointerMove={seguirLuz}>
                <div>
                  <h3>Vale ou não vale?</h3>
                  <p>
                    Arraste o seu custo. É a mesma conta que o sistema faz em cada licitação: o que sobra, a margem e o menor preço
                    sem prejuízo.
                  </p>
                </div>
                <ContaVale custo={custo} aoMudar={setCusto} />
              </article>
              <article className="lp-cartao lp-luzBaixo lp-bentoPrazo" onPointerMove={seguirLuz}>
                <h3>Prazo na mão</h3>
                <p>O que fecha hoje aparece primeiro. O que não é do ramo sai com um toque.</p>
                <ContagemPrazo />
              </article>
              <article className="lp-cartao lp-luzBaixo" onPointerMove={seguirLuz}>
                <h3>Ficha do edital</h3>
                <p>O que pedem, o que você já tem e o que falta.</p>
                <FichaEdital />
              </article>
              <article className="lp-cartao lp-luzBaixo" onPointerMove={seguirLuz}>
                <h3>Mais que o portal federal</h3>
                <p>As fontes que o Radar lê todo dia.</p>
                <FontesConsultadas />
              </article>
              <article className="lp-cartao lp-luzBaixo" onPointerMove={seguirLuz}>
                <h3>Resultados do mês</h3>
                <p>O que foi disputado, ganho e quando o dinheiro entra.</p>
                <ResumoResultados />
              </article>
            </div>
          </div>
        </section>

        {/* 4. Como funciona: quatro passos que acendem */}
        <section id="como-funciona" className="lp-secao" aria-labelledby="lp-passos-titulo">
          <div className="lp-largura">
            <div className="lp-cabeca lp-cabecaCentro">
              <Titulo id="lp-passos-titulo" linhas={["Do aviso à proposta,", "em quatro passos."]} />
              <p>Você entra para decidir e aprovar. O resto o sistema já deixou pronto.</p>
            </div>
            <div className="lp-passos">
              <div className="lp-passosLinha" aria-hidden="true">
                <i />
              </div>
              <ol data-entra>
                {PASSOS.map((p, i) => (
                  <li key={p.titulo} className="lp-passo">
                    <span className="lp-passoNumero">{String(i + 1).padStart(2, "0")}</span>
                    <h3>{p.titulo}</h3>
                    <p>{p.texto}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 5. Para quem: linhas alternadas */}
        <section className="lp-secao" aria-labelledby="lp-quem">
          <div className="lp-largura">
            <div className="lp-cabeca lp-cabecaCentro">
              <Titulo id="lp-quem" linhas={["Feito para quem vende", "sem tempo a perder."]} />
            </div>
            <div className="lp-alterna" data-entra>
              <div className="lp-alternaTexto">
                <h3>Pequena empresa e MEI</h3>
                <p>
                  Quem faz tudo sozinho e perde licitação por não ficar sabendo a tempo. O sistema faz a triagem de um funcionário, e
                  o dono só aprova pelo celular.
                </p>
                <ul className="lp-checks">
                  <li>
                    <Check size={16} aria-hidden="true" /> Informática, papelaria, escritório, manutenção e serviços
                  </li>
                  <li>
                    <Check size={16} aria-hidden="true" /> Quem nunca vendeu começa pela dispensa
                  </li>
                  <li>
                    <Check size={16} aria-hidden="true" /> Tudo funciona no celular
                  </li>
                </ul>
                <button type="button" className="lp-botao lp-botaoCheio" onClick={() => irParaTeste("empresa")}>
                  Testar com o meu CNPJ <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
              <div className="lp-cartao lp-luzBaixo lp-alternaVisual" onPointerMove={seguirLuz}>
                <MensagemZap />
                <SeloVeredito />
              </div>
            </div>
            <div className="lp-alterna lp-alternaInvertida" data-entra>
              <div className="lp-alternaTexto">
                <h3>Consultor ou analista de licitação</h3>
                <p>Um login para todos os CNPJs que você atende, com o que fecha hoje e o que espera aprovação em cada um.</p>
                <button type="button" className="lp-botao lp-botaoVazio" onClick={() => irParaTeste("consultor")}>
                  Testar com a minha carteira <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
              <div className="lp-cartao lp-luzBaixo lp-alternaVisual" onPointerMove={seguirLuz}>
                <MinhasEmpresas />
              </div>
            </div>
            <p className="lp-revenda" data-solo>
              Tem carteira de clientes, como contador ou consultor? A revenda é liberada pela Fox para parceiros indicados.{" "}
              <a href={ZAP_REVENDA} target="_blank" rel="noopener noreferrer">
                Falar sobre revenda <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </p>
          </div>
        </section>

        {/* 6. Planos */}
        <section id="planos" className="lp-secao" aria-labelledby="lp-planos">
          <div className="lp-largura">
            <div className="lp-cabeca lp-cabecaCentro">
              <Titulo id="lp-planos" linhas={["Paga por usuário.", "Sem taxa de implantação."]} />
            </div>
            <div className="lp-planos" data-entra>
              {PLANOS.map((p) => (
                <article
                  key={p.nome}
                  className={`lp-plano ${p.destaque ? "lp-planoDestaque lp-luzCima" : ""}`}
                  onPointerMove={seguirLuz}
                >
                  <h3>{p.nome}</h3>
                  <p className="lp-planoValor">{p.valor}</p>
                  <p className="lp-planoNota">{p.nota}</p>
                  <ul>
                    {p.itens.map((item) => (
                      <li key={item}>
                        <Check size={16} aria-hidden="true" /> {item}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className={`lp-botao ${p.destaque ? "lp-botaoCheio" : "lp-botaoVazio"}`}
                    onClick={() => irParaTeste(p.perfil)}
                  >
                    {p.acao} <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Perguntas */}
        <section id="perguntas" className="lp-secao" aria-labelledby="lp-perguntas">
          <div className="lp-largura lp-estreita">
            <div className="lp-cabeca lp-cabecaCentro">
              <Titulo id="lp-perguntas" linhas={["Perguntas", "de quem vende."]} />
            </div>
            <div className="lp-faq" data-entra>
              {PERGUNTAS.map((q, i) => {
                const aberto = aberta === i;
                return (
                  <div key={q.p} className={`lp-faqItem ${aberto ? "lp-faqAberto" : ""}`}>
                    <h3>
                      <button
                        type="button"
                        id={`faq-b-${i}`}
                        aria-expanded={aberto}
                        aria-controls={`faq-${i}`}
                        onClick={() => setAberta(aberto ? -1 : i)}
                      >
                        {q.p}
                        {aberto ? <Minus size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
                      </button>
                    </h3>
                    <div id={`faq-${i}`} className="lp-faqResposta" role="region" aria-labelledby={`faq-b-${i}`}>
                      <div>
                        <p>{q.r}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. Pedido de teste */}
        <section id="teste" className="lp-secao" aria-labelledby="lp-teste">
          <div className="lp-largura">
            <div className="lp-chamada lp-luzCima" data-solo>
              <div className="lp-chamadaTexto">
                <Raposa tamanho={52} className="lp-chamadaRaposa" />
                <Titulo id="lp-teste" linhas={["Amanhã às 7h,", "as licitações do seu ramo."]} />
                <p>
                  Preencha e a Fox cadastra a sua empresa com o ramo e os estados. A primeira lista chega no dia seguinte, e a
                  primeira proposta é feita junto com você.
                </p>
                <ul className="lp-checks">
                  <li>
                    <Check size={16} aria-hidden="true" /> Sem cartão e sem taxa de implantação
                  </li>
                  <li>
                    <Check size={16} aria-hidden="true" /> Funciona no celular
                  </li>
                </ul>
              </div>
              <div className="lp-formCaixa">
                <FormularioTeste key={`${perfil}-${zapTopo}`} perfil={perfil} whatsappInicial={zapTopo || undefined} />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 9. Rodapé iluminado */}
      <footer className="lp-largura lp-rodape">
        <div className="lp-rodapeCartao" data-entra>
          <div className="lp-rodapeMarca">
            <p className="lp-rodapeNome">
              <Raposa tamanho={26} /> FoxLicita <em>Pro</em>
            </p>
            <p>Licitações do seu ramo, com a proposta pronta para aprovar.</p>
            <a href="#teste" className="lp-botao lp-botaoEscuro lp-botaoPequeno">
              Pedir teste <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>
          <nav aria-label="Página" className="lp-rodapeColuna">
            <p>Página</p>
            <a href="#portal">O portal</a>
            <a href="#modulos">Módulos</a>
            <a href="#como-funciona">Como funciona</a>
            <a href="#planos">Planos</a>
          </nav>
          <nav aria-label="Ajuda" className="lp-rodapeColuna">
            <p>Ajuda</p>
            <Link href="/documentacao">Central de ajuda</Link>
            <Link href="/login">Entrar</Link>
            <a href={ZAP_CONTATO} target="_blank" rel="noopener noreferrer">
              WhatsApp (21) 2070-6930
            </a>
          </nav>
        </div>
        <p className="lp-rodapeLinha">© 2026 Fox TI Solutions · FoxLicita Pro</p>
      </footer>
    </div>
  );
}
