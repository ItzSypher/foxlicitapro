"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Image from "next/image";
import {
  Bell,
  Check,
  Columns3,
  FileText,
  FolderArchive,
  Radar,
  Search,
  ThumbsDown,
  TrendingUp,
  TriangleAlert,
  Users,
} from "lucide-react";
import "./telas.css";

/** Trechos fiéis da interface do sistema, com dados de exemplo, para a página pública. */

const real = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

const LINHAS_RADAR = [
  { nota: 87, objeto: "Toner e papel A4 para as escolas municipais", orgao: "Pref. de Niterói · RJ", valor: 9870, prazo: "Amanhã 10h", quente: true },
  { nota: 81, objeto: "Notebooks para a Secretaria de Educação", orgao: "Pref. de Petrópolis · RJ", valor: 18400, prazo: "Em 3 dias" },
  { nota: 74, objeto: "Material de escritório para o fórum", orgao: "TJ-ES · ES", valor: 6230, prazo: "Em 5 dias" },
  { nota: 69, objeto: "Manutenção de impressoras", orgao: "Câmara de Macaé · RJ", valor: 12900, prazo: "Em 6 dias" },
];

const SEMANAS = [3, 5, 4, 7, 6, 9];

/** O painel do Radar inteiro, como o dono vê às 7h. */
export function PainelSistema() {
  return (
    <div data-ui className="lp-painel">
      <aside className="lp-painelLado" aria-hidden="true">
        <p className="lp-painelMarca">
          <Image src="/raposa.svg" alt="" width={16} height={16} unoptimized loading="eager" /> FoxLicita
        </p>
        <ul>
          <li className="lp-painelAtivo">
            <Radar size={14} /> Radar
          </li>
          <li>
            <Columns3 size={14} /> Pipeline
          </li>
          <li>
            <FileText size={14} /> Propostas
          </li>
          <li>
            <TrendingUp size={14} /> Resultados
          </li>
          <li>
            <FolderArchive size={14} /> Acervo
          </li>
          <li>
            <Users size={14} /> Equipe
          </li>
        </ul>
      </aside>
      <div className="lp-painelMiolo">
        <div className="lp-painelTopo" aria-hidden="true">
          <span className="lp-painelBusca">
            <Search size={13} /> Buscar no Radar
          </span>
          <span className="lp-painelEmpresa">Papelaria Central</span>
          <Bell size={15} />
        </div>
        <dl className="lp-painelNumeros">
          <div>
            <dt>Novas do seu ramo</dt>
            <dd data-conta="42">42</dd>
          </div>
          <div>
            <dt>Fecham em 48 h</dt>
            <dd data-conta="6">6</dd>
          </div>
          <div className="lp-painelNumeroQuente">
            <dt>Propostas prontas</dt>
            <dd data-conta="3">3</dd>
          </div>
        </dl>
        <div className="lp-painelGrade">
          <section className="lp-painelBloco" aria-label="Radar de hoje">
            <p className="lp-painelTitulo">Radar de hoje</p>
            <ul className="lp-painelLista">
              {LINHAS_RADAR.map((l) => (
                <li key={l.objeto} className={l.quente ? "lp-painelLinhaQuente" : undefined}>
                  <span className="lp-painelNota">{l.nota}</span>
                  <span className="lp-painelObjeto">
                    <b>{l.objeto}</b>
                    <small>{l.orgao}</small>
                  </span>
                  <span className="lp-painelValor">{real.format(l.valor)}</span>
                  <span className="lp-painelPrazo">{l.prazo}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="lp-painelBloco lp-painelLateral" aria-label="Propostas por semana e atividade">
            <p className="lp-painelTitulo">Propostas por semana</p>
            <div className="lp-barras" aria-hidden="true">
              {SEMANAS.map((v, i) => (
                <span key={i} style={{ height: `${(v / 9) * 100}%`, "--i": i } as CSSProperties} className={i === SEMANAS.length - 1 ? "lp-barraQuente" : undefined} />
              ))}
            </div>
            <ul className="lp-atividade">
              <li>
                <time>07:12</time> Proposta pronta: toner e papel A4
              </li>
              <li>
                <time>07:00</time> 42 novas do seu ramo
              </li>
              <li>
                <time>Ontem</time> Dono aprovou: notebooks
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

export function MensagemZap() {
  return (
    <div data-ui className="lp-tela lp-zap">
      <p className="lp-zapDe">FoxLicita Pro · WhatsApp</p>
      <div className="lp-zapBalao">
        <p>Proposta pronta para revisão: toner e papel A4, {real.format(9450)}.</p>
        <span className="lp-zapHora">07:12</span>
      </div>
      <div className="lp-zapBotoes" aria-hidden="true">
        <span>Aprovar</span>
        <span>Ver proposta</span>
      </div>
    </div>
  );
}

export function SeloVeredito() {
  return (
    <div data-ui className="lp-tela lp-seloVeredito">
      <span className="lp-veredito lp-vale">Vale</span>
      <span>
        Sobra <b>{real.format(3760)}</b>
        <small>20% de margem</small>
      </span>
    </div>
  );
}

export function SeloPrazo() {
  return (
    <div data-ui className="lp-tela lp-seloPrazo">
      <TriangleAlert size={16} aria-hidden="true" />
      <span>
        <b>Fecha em 2 h</b>
        <small>Material de limpeza · sem proposta</small>
      </span>
    </div>
  );
}

export function FichaEdital() {
  return (
    <ul data-ui className="lp-tela lp-ficha">
      <li>
        <Check className="lp-ok" size={16} aria-label="Atende" /> Certidões federais e FGTS
      </li>
      <li>
        <Check className="lp-ok" size={16} aria-label="Atende" /> Entrega em até 15 dias
      </li>
      <li>
        <TriangleAlert className="lp-atencao" size={16} aria-label="Falta" /> Atestado de fornecimento
      </li>
    </ul>
  );
}

export function FontesConsultadas() {
  const fontes: { nome: string; ativa?: boolean }[] = [
    { nome: "PNCP", ativa: true },
    { nome: "Diários oficiais", ativa: true },
    { nome: "Portais de compras dos estados", ativa: true },
    { nome: "Sites de prefeituras", ativa: true },
  ];
  return (
    <ul data-ui className="lp-tela lp-fontes">
      {fontes.map((f) => (
        <li key={f.nome}>
          <span className="lp-fonteLuz" aria-hidden="true" />
          {f.nome}
          <small>lida às 7h</small>
        </li>
      ))}
    </ul>
  );
}

/** Contagem regressiva de verdade: começa em 2 h quando a página abre. */
export function ContagemPrazo() {
  const [restante, setRestante] = useState(2 * 60 * 60);
  useEffect(() => {
    const inicio = Date.now();
    const id = window.setInterval(() => {
      setRestante(Math.max(0, 2 * 60 * 60 - Math.floor((Date.now() - inicio) / 1000)));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);
  const h = String(Math.floor(restante / 3600)).padStart(2, "0");
  const m = String(Math.floor((restante % 3600) / 60)).padStart(2, "0");
  const s = String(restante % 60).padStart(2, "0");
  return (
    <div data-ui className="lp-tela lp-contagem">
      <p className="lp-contagemRotulo">Material de limpeza · Pref. de Maricá</p>
      <p className="lp-contagemRelogio" aria-label={`Fecha em ${h} horas e ${m} minutos`}>
        {h}:{m}:<span>{s}</span>
      </p>
      <div className="lp-contagemAcoes">
        <span className="lp-prazo">Sem proposta</span>
        <span className="lp-polegar">
          <ThumbsDown size={14} aria-hidden="true" /> Não gostei
        </span>
      </div>
    </div>
  );
}

export function ResumoResultados() {
  const meses = [
    { mes: "Set", disputadas: 6, ganhas: 1 },
    { mes: "Out", disputadas: 9, ganhas: 2 },
    { mes: "Nov", disputadas: 11, ganhas: 3 },
  ];
  return (
    <div data-ui className="lp-tela lp-resultado">
      <div className="lp-resultadoBarras" aria-hidden="true">
        {meses.map((m) => (
          <div key={m.mes}>
            <span className="lp-resultadoPar">
              <i style={{ height: `${(m.disputadas / 11) * 100}%` }} />
              <i className="lp-barraQuente" style={{ height: `${(m.ganhas / 11) * 100}%` }} />
            </span>
            <small>{m.mes}</small>
          </div>
        ))}
      </div>
      <dl>
        <div>
          <dt>Ganhas em novembro</dt>
          <dd data-conta="3" data-sufixo=" de 11">3 de 11</dd>
        </div>
        <div>
          <dt>A receber</dt>
          <dd className="lp-resultadoQuente" data-conta="41300" data-moeda>
            {real.format(41300)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function MinhasEmpresas() {
  const empresas: { nome: string; linha: string; ativa?: boolean }[] = [
    { nome: "Papelaria Central", linha: "2 fecham hoje · 4 em disputa", ativa: true },
    { nome: "Rede Norte Informática", linha: "1 proposta para aprovar" },
    { nome: "Manutenção Sul", linha: "3 novas do ramo" },
    { nome: "Gráfica Duque", linha: "Meta da semana: 6 de 8" },
  ];
  return (
    <ul data-ui className="lp-tela lp-empresas">
      {empresas.map((e) => (
        <li key={e.nome} className={e.ativa ? "lp-empresaAtiva" : undefined}>
          <span className="lp-empresaInicial" aria-hidden="true">
            {e.nome.charAt(0)}
          </span>
          <span>
            <b>{e.nome}</b>
            <small>{e.linha}</small>
          </span>
        </li>
      ))}
    </ul>
  );
}

export const VALOR_EXEMPLO = 18400;
export const COMISSAO_EXEMPLO = 0.1;
export const MARGEM_MINIMA = 0.08;

export function contaDoExemplo(custo: number) {
  const comissao = VALOR_EXEMPLO * COMISSAO_EXEMPLO;
  const sobra = VALOR_EXEMPLO - custo - comissao;
  const margem = sobra / VALOR_EXEMPLO;
  const minimo = Math.ceil(custo / (1 - COMISSAO_EXEMPLO));
  return { comissao, sobra, margem, minimo, vale: margem >= MARGEM_MINIMA };
}

/** A conta que o sistema faz em cada licitação, com o custo na mão de quem visita. */
export function ContaVale({ custo, aoMudar }: { custo: number; aoMudar: (custo: number) => void }) {
  const c = contaDoExemplo(custo);
  const proporcao = Math.max(0, Math.min(1, c.sobra / VALOR_EXEMPLO / 0.3));
  return (
    <div data-ui className="lp-tela lp-conta">
      <div className="lp-contaCabeca">
        <p>
          Notebooks para a Secretaria de Educação
          <small>Dispensa · valor da licitação {real.format(VALOR_EXEMPLO)}</small>
        </p>
        <span className={`lp-veredito ${c.vale ? "lp-vale" : "lp-naoVale"}`} aria-live="polite">
          {c.vale ? "Vale" : "Não vale"}
        </span>
      </div>
      <div className="lp-faixa">
        <label htmlFor="custo-exemplo">
          Seu custo <b>{real.format(custo)}</b>
        </label>
        <input
          id="custo-exemplo"
          type="range"
          min={8000}
          max={19000}
          step={100}
          value={custo}
          onChange={(e) => aoMudar(Number(e.target.value))}
        />
      </div>
      <div className="lp-contaMedidor" aria-hidden="true">
        <span style={{ width: `${proporcao * 100}%` }} className={c.vale ? undefined : "lp-medidorRuim"} />
        <i style={{ left: `${(MARGEM_MINIMA / 0.3) * 100}%` }} />
      </div>
      <dl className="lp-contaLinhas">
        <div>
          <dt>Comissão de quem opera (10%)</dt>
          <dd>{real.format(c.comissao)}</dd>
        </div>
        <div className="lp-contaForte">
          <dt>{c.sobra >= 0 ? "Sobra" : "Prejuízo"}</dt>
          <dd>
            {real.format(Math.abs(c.sobra))} · {Math.round(c.margem * 100)}%
          </dd>
        </div>
        <div>
          <dt>Preço mínimo sem prejuízo</dt>
          <dd>{real.format(c.minimo)}</dd>
        </div>
      </dl>
    </div>
  );
}
