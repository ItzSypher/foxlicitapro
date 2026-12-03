"use client";

import Image from "next/image";
import { Bell, Check, Columns3, FileText, FolderArchive, Radar, Search, TrendingUp, TriangleAlert, Users } from "lucide-react";
import "./telas.css";

/** Trechos fiéis da interface do sistema, com dados de exemplo, para a página pública. */

const real = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

const LINHAS_RADAR = [
  { nota: 87, objeto: "Toner e papel A4 para as escolas municipais", orgao: "Pref. de Niterói · RJ", valor: 9870, prazo: "Amanhã 10h", quente: true },
  { nota: 81, objeto: "Notebooks para a Secretaria de Educação", orgao: "Pref. de Petrópolis · RJ", valor: 18400, prazo: "Em 3 dias" },
  { nota: 74, objeto: "Material de escritório para o fórum", orgao: "TJ-ES · ES", valor: 6230, prazo: "Em 5 dias" },
  { nota: 69, objeto: "Manutenção de impressoras", orgao: "Câmara de Macaé · RJ", valor: 12900, prazo: "Em 6 dias" },
];

function BarraJanela({ titulo }: { titulo: string }) {
  return (
    <div className="lp-janelaBarra" aria-hidden="true">
      <Image src="/raposa.svg" alt="" width={16} height={16} unoptimized />
      <span>FoxLicita</span>
      <b>{titulo}</b>
    </div>
  );
}

function ListaRadar() {
  return (
    <ul className="lp-radarLista">
      {LINHAS_RADAR.map((l) => (
        <li key={l.objeto} className={l.quente ? "lp-radarQuente" : undefined} data-aparece>
          <span className="lp-radarNota">{l.nota}</span>
          <span className="lp-radarObjeto">
            <b>{l.objeto}</b>
            <small>{l.orgao}</small>
          </span>
          <span className="lp-radarValor">{real.format(l.valor)}</span>
          <span className="lp-radarPrazo">{l.prazo}</span>
        </li>
      ))}
    </ul>
  );
}

/** O Radar inteiro, como o dono vê às 7h: menu, três números e a lista do dia. */
export function PainelSistema() {
  return (
    <div data-ui className="lp-janela lp-painel">
      <aside className="lp-painelLado" aria-hidden="true">
        <p className="lp-painelMarca">
          <Image src="/raposa.svg" alt="" width={18} height={18} unoptimized loading="eager" /> FoxLicita
        </p>
        <ul>
          <li className="lp-painelAtivo">
            <Radar size={15} /> Radar
          </li>
          <li>
            <Columns3 size={15} /> Pipeline
          </li>
          <li>
            <FileText size={15} /> Propostas
          </li>
          <li>
            <TrendingUp size={15} /> Resultados
          </li>
          <li>
            <FolderArchive size={15} /> Acervo
          </li>
          <li>
            <Users size={15} /> Equipe
          </li>
        </ul>
      </aside>
      <div className="lp-painelMiolo">
        <div className="lp-painelTopo" aria-hidden="true">
          <span className="lp-painelBusca">
            <Search size={14} /> Buscar no Radar
          </span>
          <span className="lp-painelEmpresa">Papelaria Central</span>
          <Bell size={16} />
        </div>
        <dl className="lp-painelNumeros">
          <div data-aparece>
            <dt>Novas do seu ramo</dt>
            <dd data-conta="42">42</dd>
          </div>
          <div data-aparece>
            <dt>Fecham em 48 h</dt>
            <dd data-conta="6">6</dd>
          </div>
          <div className="lp-painelNumeroQuente" data-aparece>
            <dt>Propostas prontas</dt>
            <dd data-conta="3">3</dd>
          </div>
        </dl>
        <section aria-label="Radar de hoje">
          <p className="lp-painelTitulo">Radar de hoje</p>
          <ListaRadar />
        </section>
      </div>
    </div>
  );
}

/** Primeiro passo: a lista que chega às 7h. */
export function TelaRadar() {
  return (
    <div data-ui className="lp-janela lp-telaRadar">
      <BarraJanela titulo="Radar de hoje" />
      <div className="lp-janelaCorpo">
        <p className="lp-telaResumo" data-aparece>
          <b data-conta="42">42</b> novas do seu ramo, ordenadas pela nota de 0 a 100
        </p>
        <ListaRadar />
      </div>
    </div>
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

/** Segundo passo: a conta que o sistema faz em cada licitação, com o custo na mão de quem visita. */
export function ContaVale({ custo, aoMudar }: { custo: number; aoMudar: (custo: number) => void }) {
  const c = contaDoExemplo(custo);
  const proporcao = Math.max(0, Math.min(1, c.sobra / VALOR_EXEMPLO / 0.3));
  return (
    <div data-ui className="lp-janela lp-conta">
      <BarraJanela titulo="Vale ou não vale?" />
      <div className="lp-janelaCorpo">
        <div className="lp-contaCabeca" data-aparece>
          <p>
            Notebooks para a Secretaria de Educação
            <small>Dispensa · valor da licitação {real.format(VALOR_EXEMPLO)}</small>
          </p>
          <span className={`lp-veredito ${c.vale ? "lp-vale" : "lp-naoVale"}`} aria-live="polite">
            {c.vale ? "Vale" : "Não vale"}
          </span>
        </div>
        <div className="lp-faixa" data-aparece>
          <label htmlFor="custo-exemplo">
            Arraste o seu custo <b>{real.format(custo)}</b>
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
        <div className="lp-contaMedidor" aria-hidden="true" data-aparece>
          <span style={{ width: `${proporcao * 100}%` }} className={c.vale ? undefined : "lp-medidorRuim"} />
          <i style={{ left: `${(MARGEM_MINIMA / 0.3) * 100}%` }} />
        </div>
        <dl className="lp-contaLinhas">
          <div data-aparece>
            <dt>Comissão de quem opera (10%)</dt>
            <dd>{real.format(c.comissao)}</dd>
          </div>
          <div className="lp-contaForte" data-aparece>
            <dt>{c.sobra >= 0 ? "Sobra" : "Prejuízo"}</dt>
            <dd>
              {real.format(Math.abs(c.sobra))} · {Math.round(c.margem * 100)}%
            </dd>
          </div>
          <div data-aparece>
            <dt>Preço mínimo sem prejuízo</dt>
            <dd>{real.format(c.minimo)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

/** Terceiro passo: a proposta chega no WhatsApp e o dono aprova com um toque. */
export function TelaZap() {
  return (
    <div data-ui className="lp-janela lp-zap">
      <div className="lp-zapTopo" aria-hidden="true">
        <Image src="/raposa.svg" alt="" width={20} height={20} unoptimized />
        <span>
          <b>FoxLicita Pro</b>
          <small>WhatsApp</small>
        </span>
      </div>
      <div className="lp-zapConversa">
        <div className="lp-zapBalao" data-aparece>
          <p>
            Bom dia! Proposta pronta para revisão: <b>toner e papel A4</b>, {real.format(9450)}.
          </p>
          <span className="lp-zapHora">07:12</span>
        </div>
        <div className="lp-zapBotoes" aria-hidden="true" data-aparece>
          <span className="lp-zapAprovar">Aprovar</span>
          <span>Ver proposta</span>
        </div>
        <div className="lp-zapBalao lp-zapResposta" data-aparece>
          <p>
            <Check size={15} aria-hidden="true" /> Aprovada. O Pipeline já acompanha o prazo.
          </p>
          <span className="lp-zapHora">07:13</span>
        </div>
      </div>
    </div>
  );
}

/** Para a empresa: o que o edital pede, o que já tem e o que falta. */
export function TelaFicha() {
  return (
    <div data-ui className="lp-janela lp-ficha">
      <BarraJanela titulo="Ficha do edital" />
      <div className="lp-janelaCorpo">
        <p className="lp-telaResumo">
          <b>Toner e papel A4</b> · Pref. de Niterói
        </p>
        <ul>
          <li data-aparece>
            <Check className="lp-ok" size={18} aria-label="Atende" /> Certidões federais e FGTS
            <small>já no acervo</small>
          </li>
          <li data-aparece>
            <Check className="lp-ok" size={18} aria-label="Atende" /> Entrega em até 15 dias
            <small>cabe no seu prazo</small>
          </li>
          <li data-aparece>
            <TriangleAlert className="lp-atencao" size={18} aria-label="Falta" /> Atestado de fornecimento
            <small>falta anexar</small>
          </li>
        </ul>
      </div>
    </div>
  );
}

/** Para o consultor: todos os CNPJs da carteira num login. */
export function TelaEmpresas() {
  const empresas: { nome: string; linha: string; ativa?: boolean }[] = [
    { nome: "Papelaria Central", linha: "2 fecham hoje · 4 em disputa", ativa: true },
    { nome: "Rede Norte Informática", linha: "1 proposta para aprovar" },
    { nome: "Manutenção Sul", linha: "3 novas do ramo" },
    { nome: "Gráfica Duque", linha: "Meta da semana: 6 de 8" },
  ];
  return (
    <div data-ui className="lp-janela lp-empresas">
      <BarraJanela titulo="Minhas empresas" />
      <div className="lp-janelaCorpo">
        <ul>
          {empresas.map((e) => (
            <li key={e.nome} className={e.ativa ? "lp-empresaAtiva" : undefined} data-aparece>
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
      </div>
    </div>
  );
}
