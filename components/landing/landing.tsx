"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check, MessageCircle, Minus, Moon, Plus, Sun } from "lucide-react";
import "./landing.css";
import { ContaVale, PainelSistema, TelaFicha, TelaZap } from "./telas";
import { Bento, ligarBento } from "./bento";
import { Orbe } from "./mercurio";
import { EdgesStage } from "./edges-stage";
import { Parceiro } from "./parceiro";
import { FormularioTeste } from "./formulario-teste";
import { linkWhatsappFox, WHATSAPP_PARCEIRO_FORMATADO } from "./contato";

const ZAP_CONTATO = linkWhatsappFox("Olá! Quero saber mais sobre o FoxLicita Pro.");

/** As telas da janela fixa: a primeira é o Radar, que já vem com o texto de abertura. */
const ETAPAS = ["Radar", "Ficha", "Conta", "WhatsApp"] as const;

const LEGENDAS = [
  {
    titulo: "A ficha lê o edital",
    texto: "Lê o edital inteiro, aponta as pegadinhas e confere o que bate com o CNPJ da sua empresa, antes de você se comprometer.",
  },
  {
    titulo: "A conta diz se vale",
    texto: "Com o seu custo, o sistema mostra o que sobra, a margem e o menor preço sem prejuízo. Arraste e veja.",
  },
  {
    titulo: "Você aprova no WhatsApp",
    texto: "A proposta chega pronta, com os dados da empresa. Um toque e o Pipeline acompanha o prazo.",
  },
] as const;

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
    nome: "Teste grátis",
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
    r: "A cobrança é por usuário, por mês, e cada CNPJ começa com 1 usuário. Não há taxa de implantação. O valor vem na proposta comercial, depois de a Fox entender o seu ramo. Cada pessoa tem o próprio acesso e vê só a sua empresa.",
  },
  {
    p: "Como funciona o teste?",
    r: "Você preenche o pedido, a Fox cadastra a sua empresa com o ramo e os estados, e no dia seguinte às 7h a primeira lista já chega. A primeira proposta é feita junto com você.",
  },
  {
    p: "De onde vêm as licitações?",
    r: "Temos integração com os principais portais de licitação e consultamos o PNCP, o portal nacional, direto por API. Também entram diários oficiais e sites de prefeituras. A partir de abril de 2027 as prefeituras pequenas também passam a publicar no PNCP.",
  },
  {
    p: "Posso conversar com o FoxLicita pelo WhatsApp?",
    r: "Pode. O FoxLicita Pro tem um bot de WhatsApp que recebe as suas mensagens e responde por ali: manda a lista das 7h, abre a ficha da licitação e registra a sua aprovação. É o número oficial da Fox, sem aplicativo novo.",
  },
  {
    p: "Nunca vendi para o governo. Serve para mim?",
    r: "Serve. A dispensa é o começo mais simples: menos documentos e decisão rápida. O Radar coloca essas na frente, e a ficha mostra o que falta antes de você se comprometer.",
  },
  {
    p: "Meus dados ficam seguros?",
    r: "Cada empresa só vê os próprios dados. CPF, RG e dados bancários só aparecem dentro da proposta, e você pode pedir a exportação ou a exclusão a qualquer momento.",
  },
];

const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

/* Tema: preto por padrão. O script abaixo roda antes da primeira pintura: usa a escolha guardada e, na primeira visita,
   a preferência do sistema (guardando o resultado). O atributo fica no <html>; sem JS a página fica no escuro. */
type Tema = "escuro" | "claro";
const CHAVE_TEMA = "lp-tema";
const SCRIPT_TEMA = `(function(){var d=document.documentElement,t="escuro";try{var s=localStorage.getItem("${CHAVE_TEMA}");if(s==="claro"||s==="escuro"){t=s}else{t=matchMedia("(prefers-color-scheme: light)").matches?"claro":"escuro";localStorage.setItem("${CHAVE_TEMA}",t)}}catch(e){}d.setAttribute("data-lp-tema",t)})()`;

const ouvintesTema = new Set<() => void>();
function assinarTema(aviso: () => void) {
  ouvintesTema.add(aviso);
  return () => {
    ouvintesTema.delete(aviso);
  };
}
function lerTema(): Tema {
  return document.documentElement.dataset.lpTema === "claro" ? "claro" : "escuro";
}
function trocarTema() {
  const novo: Tema = lerTema() === "claro" ? "escuro" : "claro";
  document.documentElement.dataset.lpTema = novo;
  try {
    localStorage.setItem(CHAVE_TEMA, novo);
  } catch {
    // Sem armazenamento (modo privado, por exemplo): a troca vale só nesta visita.
  }
  ouvintesTema.forEach((aviso) => aviso());
}

/* A cena fica presa só em tela larga: é onde o fundo em shader entra. */
const CONSULTA_FIXA = "(min-width: 1001px) and (min-height: 600px)";
function assinarFixa(aviso: () => void) {
  const mq = window.matchMedia(CONSULTA_FIXA);
  mq.addEventListener("change", aviso);
  return () => mq.removeEventListener("change", aviso);
}
function lerFixa() {
  return window.matchMedia(CONSULTA_FIXA).matches;
}

/* A pílula do topo só abre depois que a página desce um pouco. */
function assinarRolagem(aviso: () => void) {
  window.addEventListener("scroll", aviso, { passive: true });
  return () => window.removeEventListener("scroll", aviso);
}
function lerRolou() {
  return window.scrollY > 160;
}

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

/** Números que contam de zero até o valor do texto. Devolve o que desfaz a contagem (o texto final volta). */
function contar(alvos: ArrayLike<Element>, extra: gsap.TweenVars): (() => void)[] {
  return Array.from(alvos).map((el) => {
    const alvo = el as HTMLElement;
    const final = alvo.textContent ?? "";
    const fim = Number(alvo.dataset.conta);
    const moeda = alvo.dataset.moeda !== undefined;
    const o = { v: 0 };
    const pintar = () => {
      const n = Math.round(o.v);
      alvo.textContent = moeda ? BRL.format(n) : String(n);
    };
    pintar();
    const tween = gsap.to(o, { v: fim, duration: 1.4, ease: "expo.out", onUpdate: pintar, ...extra });
    return () => {
      tween.kill();
      alvo.textContent = final;
    };
  });
}

/** Título em duas linhas: cada linha tem máscara própria para subir sem aparecer antes. */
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

/** Carregamento: só a raposa se enchendo de cor e voando até o canto, onde vira o botão do topo. Só CSS: se o JS falhar, ela some igual. */
function Carga() {
  return (
    <div className="lp-carga" aria-hidden="true">
      <span className="lp-cargaFox">
        <Raposa tamanho={26} className="lp-cargaBase" />
        <Raposa tamanho={26} className="lp-cargaCheia" />
      </span>
    </div>
  );
}

/** O que acontece dentro de cada tela da janela fixa (linhas que entram, medidor que enche, conversa que acontece). */
function sequencia(passo: HTMLElement, i: number, tl: gsap.core.Timeline, t0: number, k: number, ease: string) {
  const itens = Array.from(passo.querySelectorAll<HTMLElement>("[data-aparece]"));
  if (i === 1) {
    tl.from(itens, { y: 26, autoAlpha: 0, duration: 0.35 * k, stagger: 0.12 * k, ease }, t0);
  }
  if (i === 2) {
    const medidor = passo.querySelector<HTMLElement>(".lp-contaMedidor span");
    tl.from(itens, { y: 20, autoAlpha: 0, duration: 0.3 * k, stagger: 0.1 * k, ease }, t0);
    if (medidor) tl.fromTo(medidor, { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: 0.6 * k, ease }, t0 + 0.1 * k);
  }
  if (i === 3) {
    const balao = passo.querySelector<HTMLElement>(".lp-zapBalao:not(.lp-zapResposta)");
    const botoes = passo.querySelector<HTMLElement>(".lp-zapBotoes");
    const aprovar = passo.querySelector<HTMLElement>(".lp-zapAprovar");
    const resposta = passo.querySelector<HTMLElement>(".lp-zapResposta");
    if (balao) tl.from(balao, { y: 22, autoAlpha: 0, duration: 0.3 * k, ease }, t0);
    if (botoes) tl.from(botoes, { y: 18, autoAlpha: 0, duration: 0.3 * k, ease }, t0 + 0.25 * k);
    if (aprovar) {
      tl.to(aprovar, { scale: 0.9, duration: 0.1 * k, ease: "power1.in", transformOrigin: "50% 50%" }, t0 + 0.55 * k);
      tl.to(aprovar, { scale: 1, duration: 0.14 * k, ease: "power1.out" }, ">");
    }
    if (resposta) tl.from(resposta, { y: 20, autoAlpha: 0, scale: 0.96, duration: 0.3 * k, ease }, t0 + 0.8 * k);
  }
}

export function Landing() {
  const raiz = useRef<HTMLDivElement>(null);
  const [custo, setCusto] = useState(12800);
  const [perfil, setPerfil] = useState<"empresa" | "consultor">("empresa");
  const [zapTopo, setZapTopo] = useState("");
  const [aberta, setAberta] = useState(0);
  // No servidor o tema é o escuro; depois da hidratação vale o que o script gravou no <html>.
  const tema = useSyncExternalStore(assinarTema, lerTema, (): Tema => "escuro");
  const telaLarga = useSyncExternalStore(assinarFixa, lerFixa, () => false);
  const rolou = useSyncExternalStore(assinarRolagem, lerRolou, () => false);
  const [menu, setMenu] = useState(false);
  const [digitado, setDigitado] = useState({ k: "", nome: "", empresa: "" });

  // Menu do celular: Esc fecha e a página de trás não rola.
  useEffect(() => {
    if (!menu) return;
    const fechar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", fechar);
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", fechar);
      document.body.style.overflow = antes;
    };
  }, [menu]);

  useEffect(() => {
    const dono = raiz.current;
    if (!dono) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add(
      {
        movimento: "(prefers-reduced-motion: no-preference)",
        fixa: CONSULTA_FIXA,
      },
      (ctx) => {
        const cond = ctx.conditions ?? {};
        if (!cond.movimento) return; // Movimento reduzido: página pronta e parada.

        const q = <T extends Element>(seletor: string) => Array.from(dono.querySelectorAll<T>(seletor));
        const limpar: (() => void)[] = [];
        const FIM = "transform,opacity,visibility";
        const cena = dono.querySelector<HTMLElement>(".lp-cena");
        const palco = dono.querySelector<HTMLElement>(".lp-cenaPalco");
        const passos = q<HTMLElement>(".lp-cenaPasso");
        const facho = dono.querySelector<HTMLElement>(".lp-facho");

        // Primeira tela: o CSS cuida da entrada (sem esperar o JS); aqui só os números contam, depois da tela de carregamento.
        limpar.push(...contar(q(".lp-painelNumeros [data-conta]"), { delay: 1.1 }));

        if (cena && palco && passos.length === 4) {
          const texto = (i: number) => passos[i].querySelector<HTMLElement>(".lp-cenaTexto");
          const tela = (i: number) => passos[i].querySelector<HTMLElement>(".lp-cenaTela");

          if (cond.fixa) {
            // Tela larga: a cena fica presa e a janela troca de tela conforme a rolagem (scrub).
            cena.classList.add("lp-fixa");
            limpar.push(() => cena.classList.remove("lp-fixa"));
            const T = { p1: 0.8, p2: 1.9, p3: 3.1, fim: 4.8 };
            const fronteiras = [0, T.p1 + 0.15, T.p2 + 0.15, T.p3 + 0.15, T.fim];
            const barras = q<HTMLElement>(".lp-progBarra b");
            const rotulos = q<HTMLElement>(".lp-progresso li");
            gsap.set([passos[1], passos[2], passos[3]], { autoAlpha: 0 });
            gsap.set(rotulos.slice(1), { opacity: 0.5 });

            const tl = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: palco,
                start: "top 12px", // o mesmo respiro do topo (--lp-nav no CSS)
                end: () => `+=${Math.round(window.innerHeight * 3.2)}`,
                pin: true,
                scrub: 0.6,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            });

            const troca = (de: number, para: number, t: number) => {
              tl.to(passos[de], { autoAlpha: 0, duration: 0.3, ease: "power1.in" }, t)
                .to(texto(de), { y: -40, duration: 0.3, ease: "power1.in" }, t)
                .to(tela(de), { y: -60, scale: 0.96, duration: 0.3, ease: "power1.in" }, t)
                .fromTo(passos[para], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, t + 0.15)
                .fromTo(texto(para), { y: 50 }, { y: 0, duration: 0.5, ease: "power2.out" }, t + 0.15)
                .fromTo(tela(para), { y: 70, scale: 0.96 }, { y: 0, scale: 1, duration: 0.5, ease: "power2.out" }, t + 0.15);
            };
            troca(0, 1, T.p1);
            troca(1, 2, T.p2);
            troca(2, 3, T.p3);
            sequencia(passos[1], 1, tl, T.p1 + 0.4, 1, "power2.out");
            sequencia(passos[2], 2, tl, T.p2 + 0.4, 1, "power2.out");
            sequencia(passos[3], 3, tl, T.p3 + 0.4, 1, "power2.out");

            barras.forEach((b, i) => {
              tl.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: fronteiras[i + 1] - fronteiras[i] }, fronteiras[i]);
            });
            rotulos.slice(1).forEach((r, i) => {
              tl.fromTo(r, { opacity: 0.5 }, { opacity: 1, duration: 0.2 }, fronteiras[i + 1]);
            });
            // O facho acompanha a cena: desliza e gira devagar enquanto as telas trocam.
            if (facho) tl.fromTo(facho, { yPercent: 0, xPercent: 0, rotation: 18 }, { yPercent: -14, xPercent: -12, rotation: 6, duration: T.fim }, 0);
          } else {
            // Tela pequena: sem pin longo. Cada tela entra uma vez, com a mesma sequência, quando chega.
            for (let i = 1; i < 4; i++) {
              const tl = gsap.timeline({ scrollTrigger: { trigger: passos[i], start: "top 80%", once: true } });
              tl.from(texto(i), { y: 36, autoAlpha: 0, duration: 0.8, ease: "expo.out" }, 0);
              tl.from(tela(i), { y: 56, autoAlpha: 0, duration: 0.9, ease: "expo.out" }, 0.1);
              sequencia(passos[i], i, tl, 0.45, 1.2, "expo.out");
            }
            if (facho) {
              gsap.to(facho, { yPercent: -18, ease: "none", scrollTrigger: { trigger: palco, start: "top top", end: "bottom top", scrub: true } });
            }
          }
        }

        // Bento: criado depois da cena fixa, para as posições já contarem o espaço do pin.
        limpar.push(ligarBento(dono));

        // Títulos: cada linha sobe por trás de uma máscara; o texto de apoio vem logo depois.
        gsap.utils.toArray<HTMLElement>("h2.lp-linhas", dono).forEach((h) => {
          const mae = h.closest(".lp-cabeca, .lp-chamadaTexto, .lp-perguntasTitulo");
          const resto = mae ? Array.from(mae.children).filter((c) => c !== h) : [];
          const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: "top 88%", once: true } });
          tl.from(h.querySelectorAll(".lp-linha > span"), { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.12, clearProps: "transform" });
          if (resto.length) tl.from(resto, { y: 28, autoAlpha: 0, duration: 0.9, ease: "expo.out", stagger: 0.1, clearProps: FIM }, 0.3);
        });

        // Planos: os dois das pontas entram primeiro; o do meio sobe por último e mais alto.
        const planos = q<HTMLElement>(".lp-plano");
        if (planos.length === 3) {
          gsap
            .timeline({ scrollTrigger: { trigger: ".lp-planos", start: "top 84%", once: true } })
            .from([planos[0], planos[2]], { y: 70, autoAlpha: 0, duration: 0.9, ease: "expo.out", stagger: 0.14, clearProps: FIM })
            .from(planos[1], { y: 140, autoAlpha: 0, scale: 0.94, duration: 1.1, ease: "expo.out", clearProps: FIM }, ">-0.45")
            .from(planos[1].querySelectorAll("li"), { x: -14, autoAlpha: 0, duration: 0.5, ease: "power2.out", stagger: 0.07, clearProps: FIM }, ">-0.7");
        }

        // Perguntas: os itens entram em escada.
        gsap.utils.toArray<HTMLElement>("[data-entra]", dono).forEach((grupo) => {
          gsap.from(grupo.children, {
            y: 48,
            autoAlpha: 0,
            duration: 1,
            stagger: 0.1,
            ease: "expo.out",
            clearProps: FIM,
            scrollTrigger: { trigger: grupo, start: "top 86%", once: true },
          });
        });

        // Pedido de teste: o cartão chega, acende na cor da marca e os campos entram um a um.
        const caixa = dono.querySelector<HTMLElement>(".lp-formCaixa");
        if (caixa) {
          const campos = q<HTMLElement>(".lp-formCaixa .lp-form > *");
          const brilho = gsap.timeline({ scrollTrigger: { trigger: caixa, start: "top 82%", once: true } });
          brilho.from(caixa, { y: 60, autoAlpha: 0, duration: 0.9, ease: "expo.out", clearProps: FIM });
          brilho.fromTo(
            caixa,
            { boxShadow: "0 0 0 0 rgba(245,126,17,0), 0 0 0 0 rgba(245,126,17,0)" },
            { boxShadow: "0 0 0 2px rgba(245,126,17,0.9), 0 0 90px 10px rgba(245,126,17,0.3)", duration: 0.7, ease: "power2.out" },
            0.25,
          );
          brilho.to(caixa, { boxShadow: "0 0 0 1px rgba(245,126,17,0.55), 0 0 0 0 rgba(245,126,17,0)", duration: 1.4, ease: "power2.inOut" }, ">0.2");
          if (campos.length) brilho.from(campos, { y: 20, autoAlpha: 0, duration: 0.7, stagger: 0.07, ease: "expo.out", clearProps: FIM }, 0.4);
        }

        return () => limpar.forEach((f) => f());
      },
    );

    // As posições dependem das fontes e das imagens; mede de novo quando tudo chegou.
    const medir = () => ScrollTrigger.refresh();
    const atraso = window.setTimeout(medir, 500);
    void document.fonts?.ready.then(medir);
    window.addEventListener("load", medir);
    return () => {
      window.clearTimeout(atraso);
      window.removeEventListener("load", medir);
      mm.revert();
    };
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

  const outroTema = tema === "escuro" ? "claro" : "escuro";

  // O que a pessoa digita no pedido aparece na mensagem de exemplo das 7h. Vale só para o formulário em tela (a chave muda quando ele recomeça).
  const chaveForm = `${perfil}-${zapTopo}`;
  const nomeDigitado = digitado.k === chaveForm ? digitado.nome.trim().split(/\s+/)[0] : "";
  const empresaDigitada = digitado.k === chaveForm ? digitado.empresa.trim() : "";
  function aoDigitar(e: FormEvent<HTMLDivElement>) {
    const alvo = e.target;
    if (!(alvo instanceof HTMLInputElement)) return;
    if (alvo.id === "pedido-nome") setDigitado((d) => ({ k: chaveForm, nome: alvo.value.slice(0, 60), empresa: d.k === chaveForm ? d.empresa : "" }));
    if (alvo.id === "pedido-empresa") setDigitado((d) => ({ k: chaveForm, nome: d.k === chaveForm ? d.nome : "", empresa: alvo.value.slice(0, 60) }));
  }

  return (
    <>
      <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      <div ref={raiz} className="lp">
        <Carga />
        <a href="#teste" className="lp-pular">
          Ir para o pedido de teste
        </a>

        <Link href="/" className="lp-logoCanto" aria-label="FoxLicita Pro, início">
          <Raposa tamanho={26} />
        </Link>
        <button
          type="button"
          className="lp-logoCanto lp-logoMenu"
          aria-label={menu ? "Fechar o menu" : "Abrir o menu"}
          aria-expanded={menu}
          aria-controls="lp-menu"
          onClick={() => setMenu((v) => !v)}
        >
          <Raposa tamanho={26} />
        </button>

        <header className={`lp-pilula ${rolou ? "lp-pilulaAberta" : ""}`} inert={!rolou}>
          <nav aria-label="Seções" className="lp-navLinks">
            <a href="#recursos">Recursos</a>
            <a href="#planos">Planos</a>
            <a href="#parceiro">Parceiros</a>
            <a href="#perguntas">Perguntas</a>
          </nav>
          <button type="button" className="lp-tema" onClick={trocarTema} aria-label={`Mudar para o tema ${outroTema}`} title={`Tema ${outroTema}`}>
            {tema === "escuro" ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
          </button>
          <Link href="/login" className="lp-entrar">
            Entrar
          </Link>
          <a href="#teste" className="lp-botao lp-botaoPequeno">
            <span>Pedir teste</span>
            <Orbe />
          </a>
        </header>

        <nav id="lp-menu" aria-label="Menu" className={`lp-menu ${menu ? "lp-menuAberto" : ""}`} inert={!menu}>
          <a href="#recursos" onClick={() => setMenu(false)}>
            Recursos
          </a>
          <a href="#planos" onClick={() => setMenu(false)}>
            Planos
          </a>
          <a href="#parceiro" onClick={() => setMenu(false)}>
            Parceiros
          </a>
          <a href="#perguntas" onClick={() => setMenu(false)}>
            Perguntas
          </a>
          <Link href="/login">Entrar</Link>
          <div className="lp-menuRodape">
            <button type="button" className="lp-tema" onClick={trocarTema} aria-label={`Mudar para o tema ${outroTema}`}>
              {tema === "escuro" ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            </button>
            <a href="#teste" className="lp-botao" onClick={() => setMenu(false)}>
              <span>Pedir teste grátis</span>
              <Orbe />
            </a>
          </div>
        </nav>

        <main>
          {/* 1. Topo e cena: a janela do sistema fica à direita e troca de tela ao rolar */}
          <section className="lp-cena" aria-label="O FoxLicita em quatro telas">
            <EdgesStage ativo={tema === "escuro" && telaLarga} className={`lp-cenaPalco ${tema === "escuro" && telaLarga ? "lp-palcoShader" : ""}`}>
              <div className="lp-facho" aria-hidden="true" />

              <div className="lp-cenaPasso lp-passoTopo">
                <div className="lp-cenaTexto">
                  <h1 id="lp-titulo" className="lp-linhas">
                    <span className="lp-linha">
                      <span style={{ "--i": 0 } as CSSProperties}>Licitação do seu ramo,</span>
                    </span>
                    <span className="lp-linha lp-linhaLaranja">
                      <span style={{ "--i": 1 } as CSSProperties}>com a proposta pronta.</span>
                    </span>
                  </h1>
                  <p className="lp-cenaApoio">
                    Todo dia às 7h o FoxLicita busca nos principais portais e no PNCP, lê o edital, aponta as pegadinhas e deixa a proposta pronta
                    para você aprovar no WhatsApp.
                  </p>
                  <form className="lp-topoForm" onSubmit={enviarTopo}>
                    <label htmlFor="topo-zap" className="lp-somenteLeitor">
                      Seu WhatsApp com DDD
                    </label>
                    <MessageCircle size={20} aria-hidden="true" className="lp-topoFormIcone" />
                    <input id="topo-zap" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="Seu WhatsApp com DDD" />
                    <button type="submit" className="lp-botao">
                      <span>Pedir teste grátis</span>
                      <Orbe />
                    </button>
                  </form>
                  <p className="lp-topoNota">Sem cartão e sem taxa de implantação</p>
                </div>
                <figure className="lp-cenaTela">
                  <PainelSistema />
                  <figcaption>Exemplo com dados fictícios</figcaption>
                </figure>
              </div>

              {LEGENDAS.map((l, n) => (
                <div key={l.titulo} className="lp-cenaPasso">
                  <div className="lp-cenaTexto">
                    <h2 className="lp-cenaTitulo">{l.titulo}</h2>
                    <p className="lp-cenaApoio">{l.texto}</p>
                  </div>
                  <div className="lp-cenaTela">
                    {n === 0 && <TelaFicha />}
                    {n === 1 && <ContaVale custo={custo} aoMudar={setCusto} />}
                    {n === 2 && <TelaZap />}
                  </div>
                </div>
              ))}

              <ol className="lp-progresso" aria-hidden="true">
                {ETAPAS.map((e) => (
                  <li key={e}>
                    {e}
                    <span className="lp-progBarra">
                      <b />
                    </span>
                  </li>
                ))}
              </ol>
            </EdgesStage>
          </section>

          {/* 2. Recursos */}
          <section id="recursos" className="lp-secao" aria-labelledby="lp-recursos">
            <div className="lp-largura">
              <div className="lp-cabeca lp-cabecaCentro">
                <Titulo id="lp-recursos" linhas={["Depois do Radar,", "o sistema segue com você."]} />
                <p>Cada recurso funcionando no próprio sistema, com dados de exemplo.</p>
              </div>
              <Bento />
            </div>
          </section>

          {/* 3. Planos */}
          <section id="planos" className="lp-secao" aria-labelledby="lp-planos">
            <div className="lp-largura">
              <div className="lp-cabeca lp-cabecaCentro">
                <Titulo id="lp-planos" linhas={["Comece de graça.", "Pague por usuário."]} />
                <p>O teste não pede cartão. Depois, a cobrança é por usuário, sem taxa de implantação.</p>
              </div>
              <div className="lp-planos">
                {PLANOS.map((p) => (
                  <article key={p.nome} className={`lp-plano ${p.destaque ? "lp-planoDestaque" : ""}`}>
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
                      className="lp-botao"
                      onClick={() => irParaTeste(p.perfil)}
                    >
                      <span>{p.acao}</span>
                      <Orbe />
                    </button>
                  </article>
                ))}
              </div>
              <p className="lp-revenda">
                Tem carteira de clientes, como contador ou consultor?{" "}
                <a href="#parceiro">
                  Veja como ser parceiro <ArrowRight size={14} aria-hidden="true" />
                </a>
              </p>
            </div>
          </section>

          {/* 4. Seja parceiro */}
          <section id="parceiro" className="lp-secao" aria-labelledby="lp-parceiro">
            <div className="lp-largura">
              <div className="lp-cabeca lp-cabecaCentro">
                <Titulo id="lp-parceiro" linhas={["Indique a Fox", "e receba todo mês."]} />
                <p>
                  Para contador, consultor e assessoria com carteira de clientes. Arraste e veja como o ganho recorrente cresce, depois fale direto
                  no WhatsApp <span className="lp-semQuebra">{WHATSAPP_PARCEIRO_FORMATADO}</span>.
                </p>
              </div>
              <Parceiro />
            </div>
          </section>

          {/* 5. Perguntas */}
          <section id="perguntas" className="lp-secao" aria-labelledby="lp-perguntas">
            <div className="lp-largura lp-perguntas">
              <div className="lp-perguntasTitulo">
                <Titulo id="lp-perguntas" linhas={["Perguntas", "de quem vende."]} />
              </div>
              <div className="lp-faq" data-entra>
                {PERGUNTAS.map((item, i) => {
                  const aberto = aberta === i;
                  return (
                    <div key={item.p} className={`lp-faqItem ${aberto ? "lp-faqAberto" : ""}`}>
                      <h3>
                        <button
                          type="button"
                          id={`faq-b-${i}`}
                          aria-expanded={aberto}
                          aria-controls={`faq-${i}`}
                          onClick={() => setAberta(aberto ? -1 : i)}
                        >
                          {item.p}
                          {aberto ? <Minus size={20} aria-hidden="true" /> : <Plus size={20} aria-hidden="true" />}
                        </button>
                      </h3>
                      <div id={`faq-${i}`} className="lp-faqResposta" role="region" aria-labelledby={`faq-b-${i}`}>
                        <div>
                          <p>{item.r}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 6. Pedido de teste */}
          <section id="teste" className="lp-secao lp-secaoTeste" aria-labelledby="lp-teste">
            <div className="lp-largura">
              <div className="lp-chamada">
                <div className="lp-chamadaTexto">
                  <Raposa tamanho={56} />
                  <Titulo id="lp-teste" linhas={["Amanhã às 7h,", "as licitações do seu ramo."]} />
                  <p>
                    Preencha e a Fox cadastra a sua empresa com o ramo e os estados. A primeira lista chega no dia seguinte, e a primeira proposta
                    é feita junto com você.
                  </p>
                  <div className="lp-previa" aria-live="polite">
                    <p className="lp-previaTopo">Prévia da mensagem das 7h</p>
                    <p className="lp-previaBalao">
                      Bom dia, <b className={nomeDigitado ? undefined : "lp-previaVazio"}>{nomeDigitado || "seu nome"}</b>! Estas são as licitações do ramo da{" "}
                      <b className={empresaDigitada ? undefined : "lp-previaVazio"}>{empresaDigitada || "sua empresa"}</b> para hoje, cada uma com a conta
                      de lucro. Quer ver a primeira ficha?
                    </p>
                  </div>
                  <ul className="lp-checks">
                    <li>
                      <Check size={18} aria-hidden="true" /> Sem cartão e sem taxa de implantação
                    </li>
                    <li>
                      <Check size={18} aria-hidden="true" /> Funciona no celular
                    </li>
                  </ul>
                </div>
                <div className="lp-formCaixa" onInput={aoDigitar}>
                  <FormularioTeste key={chaveForm} perfil={perfil} whatsappInicial={zapTopo || undefined} />
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="lp-rodape">
          <div className="lp-largura lp-rodapeDentro">
            <div className="lp-rodapeMarca">
              <p className="lp-rodapeNome">
                <Raposa tamanho={30} /> FoxLicita <em>Pro</em>
              </p>
              <p>Licitações do seu ramo, com a proposta pronta para aprovar.</p>
            </div>
            <nav aria-label="Rodapé" className="lp-rodapeLinks">
              <a href="#recursos">Recursos</a>
              <a href="#planos">Planos</a>
              <a href="#parceiro">Seja parceiro</a>
              <a href="#perguntas">Perguntas</a>
              <a href="#teste">Pedir teste</a>
              <Link href="/documentacao">Central de ajuda</Link>
              <Link href="/login">Entrar</Link>
              <a href={ZAP_CONTATO} target="_blank" rel="noopener noreferrer">
                WhatsApp (21) 2070-6930
              </a>
            </nav>
          </div>
          <div className="lp-largura">
            <p className="lp-rodapeLinha">© 2026 Fox TI Solutions · FoxLicita Pro</p>
          </div>
        </footer>
      </div>
    </>
  );
}
