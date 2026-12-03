"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, Check, MessageCircle, Minus, Plus } from "lucide-react";
import "./landing.css";
import { ContaVale, PainelSistema, TelaEmpresas, TelaFicha, TelaRadar, TelaZap } from "./telas";
import { FormularioTeste } from "./formulario-teste";
import { linkWhatsappFox } from "./contato";

const ZAP_REVENDA = linkWhatsappFox("Olá! Tenho carteira de clientes e quero saber da revenda do FoxLicita Pro.");
const ZAP_CONTATO = linkWhatsappFox("Olá! Quero saber mais sobre o FoxLicita Pro.");

const PASSOS = [
  {
    titulo: "O Radar acha",
    texto: "Às 7h chegam as licitações abertas do seu ramo, nos estados que você atende, cada uma com nota de 0 a 100.",
  },
  {
    titulo: "A conta decide",
    texto: "O sistema lê o edital e faz a conta com o seu custo: o que sobra, a margem e o menor preço sem prejuízo. Arraste ao lado e veja.",
  },
  {
    titulo: "Você aprova",
    texto: "A proposta chega no WhatsApp com os dados da empresa. Um toque e o Pipeline acompanha o prazo.",
  },
];

const QUEM = {
  empresa: {
    nome: "Empresa ou MEI",
    titulo: "Quem faz tudo sozinho e perde licitação por não ficar sabendo",
    texto: "O sistema faz a triagem de um funcionário e o dono só aprova pelo celular. A ficha mostra o que o edital pede, o que você já tem e o que falta.",
    itens: ["Informática, papelaria, escritório, manutenção e serviços", "Quem nunca vendeu começa pela dispensa", "Tudo funciona no celular"],
    acao: "Testar com o meu CNPJ",
  },
  consultor: {
    nome: "Consultor ou analista",
    titulo: "Um login para todos os CNPJs que você atende",
    texto: "Cada cliente tem o seu Radar e o seu Pipeline. Você vê o que fecha hoje e o que espera aprovação em cada um, e o dono aprova pelo WhatsApp dele.",
    itens: ["Tela Minhas empresas com a carteira inteira", "Cada cliente com os próprios ramos e estados", "Propostas com os dados e a assinatura de cada empresa"],
    acao: "Testar com a minha carteira",
  },
} as const;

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
    r: "Do PNCP, o portal nacional, e também de diários oficiais, portais de compras dos estados e sites de prefeituras. A partir de abril de 2027 as prefeituras pequenas também passam a publicar no PNCP.",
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

/** Tela de carregamento curta: a raposa aparece e a página sobe. Só CSS: se o JS falhar, ela some igual. */
function Carga() {
  return (
    <div className="lp-carga" aria-hidden="true">
      <Raposa tamanho={72} className="lp-cargaRaposa" />
    </div>
  );
}

export function Landing() {
  const raiz = useRef<HTMLDivElement>(null);
  const [custo, setCusto] = useState(12800);
  const [perfil, setPerfil] = useState<"empresa" | "consultor">("empresa");
  const [quem, setQuem] = useState<"empresa" | "consultor">("empresa");
  const [zapTopo, setZapTopo] = useState("");
  const [aberta, setAberta] = useState(0);
  const [passo, setPasso] = useState(0);
  // Falso no servidor e na primeira pintura; verdadeiro quando o JS assume (aí a janela fixa passa a trocar de tela).
  const ligado = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // Com JS, a janela fixa troca de tela conforme o passo que está na leitura; sem JS as três telas ficam em fila.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const gatilhos = gsap.utils.toArray<HTMLElement>(".lp-passo").map((el, i) =>
      ScrollTrigger.create({
        trigger: el,
        start: "top 60%",
        end: "bottom 60%",
        onToggle: (st) => {
          if (st.isActive) setPasso(i);
        },
      }),
    );
    const atualizar = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      window.clearTimeout(atualizar);
      gatilhos.forEach((g) => g.kill());
    };
  }, [ligado]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const limpar: (() => void)[] = [];
      const FIM = "transform,opacity";

      // Primeira tela: o CSS cuida da entrada (sem esperar o JS); aqui só os números contam, depois da tela de carregamento.
      limpar.push(...contar(document.querySelectorAll(".lp-painelNumeros [data-conta]"), { delay: 1.6 }));

      // Títulos: cada linha sobe por trás de uma máscara; o texto de apoio vem logo depois.
      gsap.utils.toArray<HTMLElement>("h2.lp-linhas").forEach((h) => {
        const dono = h.closest(".lp-cabeca, .lp-chamadaTexto, .lp-perguntasTitulo");
        const resto = dono ? Array.from(dono.children).filter((c) => c !== h) : [];
        const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: "top 88%", once: true } });
        tl.from(h.querySelectorAll(".lp-linha > span"), { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.12, clearProps: "transform" });
        if (resto.length) tl.from(resto, { y: 28, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.1, clearProps: FIM }, 0.3);
      });

      // Grupos: os filhos entram em escada, visíveis de verdade.
      gsap.utils.toArray<HTMLElement>("[data-entra]").forEach((grupo) => {
        gsap.from(grupo.children, {
          y: 48,
          opacity: 0,
          duration: 1,
          stagger: 0.1,
          ease: "expo.out",
          clearProps: FIM,
          scrollTrigger: { trigger: grupo, start: "top 86%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-solo]").forEach((el) => {
        gsap.from(el, {
          y: 48,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          clearProps: FIM,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // Formulário: os campos entram um a um depois do cartão.
      const campos = gsap.utils.toArray<HTMLElement>(".lp-formCaixa .lp-form > *");
      if (campos.length) {
        gsap.from(campos, {
          y: 20,
          opacity: 0,
          duration: 0.8,
          stagger: 0.07,
          delay: 0.3,
          ease: "expo.out",
          clearProps: FIM,
          scrollTrigger: { trigger: ".lp-formCaixa", start: "top 85%", once: true },
        });
      }

      return () => limpar.forEach((f) => f());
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

  const q = QUEM[quem];

  return (
    <div ref={raiz} className="lp">
      <Carga />
      <a href="#teste" className="lp-pular">
        Ir para o pedido de teste
      </a>

      <header className="lp-nav">
        <div className="lp-navDentro">
          <Link href="/" className="lp-marcaNav" aria-label="FoxLicita Pro, início">
            <Raposa tamanho={26} />
            <span>
              FoxLicita <em>Pro</em>
            </span>
          </Link>
          <nav aria-label="Seções" className="lp-navLinks">
            <a href="#manha">A manhã</a>
            <a href="#quem">Para quem</a>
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
        </div>
      </header>

      <main>
        {/* 1. Topo: promessa, campo e o Radar grande */}
        <section className="lp-topo" aria-labelledby="lp-titulo">
          <div className="lp-largura lp-topoTexto">
            <h1 id="lp-titulo" className="lp-linhas">
              <span className="lp-linha">
                <span style={{ "--i": 0 } as CSSProperties}>Licitação do seu ramo,</span>
              </span>
              <span className="lp-linha lp-linhaLaranja">
                <span style={{ "--i": 1 } as CSSProperties}>com a proposta pronta.</span>
              </span>
            </h1>
            <p className="lp-topoApoio">
              Todo dia às 7h o FoxLicita lê os portais, diz se cada licitação vale a pena e deixa a proposta pronta para você aprovar no
              WhatsApp.
            </p>
            <form className="lp-topoForm" onSubmit={enviarTopo}>
              <label htmlFor="topo-zap" className="lp-somenteLeitor">
                Seu WhatsApp com DDD
              </label>
              <MessageCircle size={20} aria-hidden="true" className="lp-topoFormIcone" />
              <input id="topo-zap" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="Seu WhatsApp com DDD" />
              <button type="submit" className="lp-botao lp-botaoCheio">
                Pedir teste grátis <ArrowRight size={16} aria-hidden="true" />
              </button>
            </form>
            <p className="lp-topoNota">Sem cartão e sem taxa de implantação</p>
          </div>

          <div className="lp-palco">
            <div className="lp-pessegoPainel" aria-hidden="true" />
            <figure className="lp-janelaGrande">
              <PainelSistema />
              <figcaption>Exemplo com dados fictícios</figcaption>
            </figure>
          </div>
        </section>

        {/* 2. A manhã em três toques: uma janela, três telas */}
        <section id="manha" className="lp-secao" aria-labelledby="lp-manha">
          <div className="lp-largura">
            <div className="lp-cabeca">
              <Titulo id="lp-manha" linhas={["O portal é grátis.", "O trabalho, não."]} />
              <p>
                O portal do governo mostra tudo, para todo mundo. O FoxLicita acha o que é do seu ramo, faz a conta e monta a proposta. Você só decide.
              </p>
            </div>
            <div className={`lp-manha ${ligado ? "lp-ligado" : ""}`}>
              <ol className="lp-passos">
                {PASSOS.map((p, i) => (
                  <li key={p.titulo} className={`lp-passo ${passo === i ? "lp-passoAtivo" : ""}`}>
                    <h3>{p.titulo}</h3>
                    <p>{p.texto}</p>
                  </li>
                ))}
              </ol>
              <div className="lp-fixa">
                <div className="lp-fixaPeso" aria-hidden="true" />
                <div className="lp-estados">
                  <div className={`lp-estado ${passo === 0 ? "lp-estadoAtivo" : ""}`} inert={ligado && passo !== 0}>
                    <TelaRadar />
                  </div>
                  <div className={`lp-estado ${passo === 1 ? "lp-estadoAtivo" : ""}`} inert={ligado && passo !== 1}>
                    <ContaVale custo={custo} aoMudar={setCusto} />
                  </div>
                  <div className={`lp-estado ${passo === 2 ? "lp-estadoAtivo" : ""}`} inert={ligado && passo !== 2}>
                    <TelaZap />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Para quem */}
        <section id="quem" className="lp-secao" aria-labelledby="lp-quem">
          <div className="lp-largura">
            <div className="lp-cabeca lp-cabecaCentro">
              <Titulo id="lp-quem" linhas={["Feito para quem vende", "sem tempo a perder."]} />
            </div>
            <div className="lp-abas" role="tablist" aria-label="Perfil" data-solo>
              {(Object.keys(QUEM) as (keyof typeof QUEM)[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  id={`aba-${k}`}
                  aria-selected={quem === k}
                  aria-controls="painel-quem"
                  className={quem === k ? "lp-abaAtiva" : undefined}
                  onClick={() => setQuem(k)}
                >
                  {QUEM[k].nome}
                </button>
              ))}
            </div>
            <div key={quem} id="painel-quem" role="tabpanel" aria-labelledby={`aba-${quem}`} className="lp-quem">
              <div className="lp-quemTexto">
                <h3>{q.titulo}</h3>
                <p>{q.texto}</p>
                <ul className="lp-checks">
                  {q.itens.map((item) => (
                    <li key={item}>
                      <Check size={18} aria-hidden="true" /> {item}
                    </li>
                  ))}
                </ul>
                <button type="button" className="lp-botao lp-botaoCheio" onClick={() => irParaTeste(quem)}>
                  {q.acao} <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
              <div className="lp-quemTela">
                <div className="lp-pessegoFundo" aria-hidden="true" />
                {quem === "empresa" ? <TelaFicha /> : <TelaEmpresas />}
              </div>
            </div>
            <p className="lp-revenda">
              Tem carteira de clientes, como contador ou consultor? A revenda é liberada pela Fox para parceiros indicados.{" "}
              <a href={ZAP_REVENDA} target="_blank" rel="noopener noreferrer">
                Falar sobre revenda <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </p>
          </div>
        </section>

        {/* 4. Perguntas */}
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

        {/* 5. Pedido de teste */}
        <section id="teste" className="lp-secao lp-secaoTeste" aria-labelledby="lp-teste">
          <div className="lp-largura">
            <div className="lp-chamada">
              <div className="lp-chamadaTexto">
                <Raposa tamanho={56} className="lp-chamadaRaposa" />
                <Titulo id="lp-teste" linhas={["Amanhã às 7h,", "as licitações do seu ramo."]} />
                <p>
                  Preencha e a Fox cadastra a sua empresa com o ramo e os estados. A primeira lista chega no dia seguinte, e a primeira proposta
                  é feita junto com você.
                </p>
                <ul className="lp-checks">
                  <li>
                    <Check size={18} aria-hidden="true" /> Sem cartão e sem taxa de implantação
                  </li>
                  <li>
                    <Check size={18} aria-hidden="true" /> Funciona no celular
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

      <footer className="lp-rodape">
        <div className="lp-largura lp-rodapeDentro">
          <div className="lp-rodapeMarca">
            <p className="lp-rodapeNome">
              <Raposa tamanho={30} /> FoxLicita <em>Pro</em>
            </p>
            <p>Licitações do seu ramo, com a proposta pronta para aprovar.</p>
          </div>
          <nav aria-label="Rodapé" className="lp-rodapeLinks">
            <a href="#manha">A manhã</a>
            <a href="#quem">Para quem</a>
            <a href="#perguntas">Perguntas</a>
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
  );
}
