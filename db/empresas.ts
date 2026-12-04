import "server-only";
import type postgres from "postgres";
import { z } from "zod";
import { sql } from "@/db/client";
import { formatarCnpj, somenteDigitos, type EmpresaConsultada } from "@/core/brasilapi";
import { areasDasRegioes, normalizarAreas, regioesDasAreas, type Areas } from "@/core/areas";
import { ehPorte, ehRegiao, normalizarFoco, type CnaePerfil, type PerfilEmpresa } from "@/core/perfil";
import type { Regiao } from "@/core/types";
import { criarUsuario } from "@/db/usuarios";
import type { Usuario } from "@/core/types-equipe";
import { COMISSAO_AO_MARCAR, normalizarComissao } from "@/core/lucro";

const FORMATO_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class CnpjJaCadastrado extends Error {
  constructor() {
    super("Já existe uma empresa com esse CNPJ.");
    this.name = "CnpjJaCadastrado";
  }
}

const cnaeSchema = z.object({
  codigo: z.string().min(1).max(20),
  descricao: z.string().max(300),
  frente: z.enum(["servicos", "produtos"]),
  principal: z.boolean().default(false),
});

export const cnaesSchema = z.array(cnaeSchema).max(120);

interface LinhaEmpresa {
  id: string;
  cnpj: string;
  razao_social: string;
  nome_fantasia: string | null;
  porte: string;
  uf: string;
  municipio: string;
  cnaes: unknown;
  regioes: unknown;
  areas: unknown;
  radar_tudo_do_ramo: boolean;
  foco: string[] | null;
  foco_evitar: string[] | null;
  ativa: boolean;
  criada_em: Date;
  data_abertura: string | null;
  endereco: string | null;
  cep: string | null;
  telefone: string | null;
  email_contato: string | null;
  responsavel: string | null;
  representante_cpf: string | null;
  representante_rg: string | null;
  dados_bancarios: string | null;
  teste: boolean;
}

const colunas = () => sql`id, cnpj, razao_social, nome_fantasia, porte, uf, municipio, cnaes, regioes, areas, radar_tudo_do_ramo, foco, foco_evitar, ativa, criada_em,
  to_char(data_abertura, 'YYYY-MM-DD') as data_abertura, endereco, cep, telefone, email_contato, responsavel,
  representante_cpf, representante_rg, dados_bancarios, teste`;

export interface Empresa extends PerfilEmpresa {
  ativa: boolean;
  criadaEm: string;
}

function lerRegioes(bruto: unknown): Regiao[] {
  return Array.isArray(bruto) ? bruto.filter(ehRegiao) : [];
}

/** Áreas gravadas; sem elas (empresa anterior à migration), valem as equivalentes às regiões antigas. */
function lerAreas(l: LinhaEmpresa, regioes: Regiao[]): Areas {
  if (l.areas === null || l.areas === undefined) return areasDasRegioes(regioes, l.uf, l.municipio);
  return normalizarAreas(l.areas);
}

function converter(l: LinhaEmpresa): Empresa {
  const cnaes = cnaesSchema.safeParse(l.cnaes);
  const regioes = lerRegioes(l.regioes);
  return {
    id: l.id,
    cnpj: formatarCnpj(l.cnpj),
    razaoSocial: l.razao_social,
    nomeFantasia: l.nome_fantasia,
    porte: ehPorte(l.porte) ? l.porte : "demais",
    uf: l.uf,
    municipio: l.municipio,
    dataAbertura: l.data_abertura,
    cnaes: cnaes.success ? cnaes.data : [],
    regioes,
    areas: lerAreas(l, regioes),
    radarTudoDoRamo: l.radar_tudo_do_ramo === true,
    foco: Array.isArray(l.foco) ? normalizarFoco(l.foco.filter((t): t is string => typeof t === "string")) : [],
    focoEvitar: Array.isArray(l.foco_evitar) ? normalizarFoco(l.foco_evitar.filter((t): t is string => typeof t === "string")) : [],
    endereco: l.endereco,
    cep: l.cep,
    telefone: l.telefone,
    email: l.email_contato,
    responsavel: l.responsavel,
    representanteCpf: l.representante_cpf,
    representanteRg: l.representante_rg,
    dadosBancarios: l.dados_bancarios,
    // Pesada (imagem): fora do select geral. Quem precisa lê com lerAssinatura.
    assinatura: null,
    teste: l.teste === true,
    ativa: l.ativa,
    criadaEm: l.criada_em.toISOString(),
  };
}

/** Perfil de uma empresa; null se o id não existe. O id vem da sessão, nunca do cliente. */
export async function lerEmpresa(id: string): Promise<Empresa | null> {
  if (!FORMATO_ID.test(id)) return null;
  const linhas = await sql<LinhaEmpresa[]>`select ${colunas()} from empresas where id = ${id} limit 1`;
  return linhas[0] ? converter(linhas[0]) : null;
}

export async function listarEmpresas(): Promise<Array<Empresa & { usuarios: number }>> {
  const linhas = await sql<Array<LinhaEmpresa & { usuarios: number }>>`
    select ${colunas()}, (select count(*)::int from usuarios u where u.empresa_id = empresas.id and u.ativo) as usuarios
    from empresas order by ativa desc, lower(razao_social) asc
  `;
  return linhas.map((l) => ({ ...converter(l), usuarios: l.usuarios }));
}

/** Áreas de cada empresa ativa: base da coleta do Radar (união das UFs). */
export async function listarAreasEmpresasAtivas(): Promise<Areas[]> {
  const linhas = await sql<{ regioes: unknown; areas: unknown; uf: string; municipio: string }[]>`
    select regioes, areas, uf, municipio from empresas where ativa`;
  return linhas.map((l) =>
    l.areas === null || l.areas === undefined ? areasDasRegioes(lerRegioes(l.regioes), l.uf, l.municipio) : normalizarAreas(l.areas),
  );
}

/** CNAEs de todas as empresas ativas: base das palavras-chave da segunda fonte (Alerta Licitação). */
export async function listarCnaesEmpresasAtivas(): Promise<CnaePerfil[]> {
  const linhas = await sql<{ cnaes: unknown }[]>`select cnaes from empresas where ativa`;
  return linhas.flatMap((l) => {
    const r = cnaesSchema.safeParse(l.cnaes);
    return r.success ? r.data : [];
  });
}

export async function listarIdsEmpresasAtivas(): Promise<string[]> {
  const linhas = await sql<{ id: string }[]>`select id from empresas where ativa order by criada_em asc`;
  return linhas.map((l) => l.id);
}

export interface NovaEmpresa extends Omit<EmpresaConsultada, "cnpj"> {
  cnpj: string;
  regioes: Regiao[];
}

/** Grava a empresa dentro da transação. */
async function inserirEmpresa(tx: postgres.TransactionSql, nova: NovaEmpresa, teste: boolean): Promise<Empresa> {
  const cnaes = cnaesSchema.parse(nova.cnaes);
  const cnaesJson = JSON.parse(JSON.stringify(cnaes)) as postgres.JSONValue;
  const regioesJson = JSON.parse(JSON.stringify(nova.regioes.filter(ehRegiao))) as postgres.JSONValue;
  const areasJson = JSON.parse(JSON.stringify(areasDasRegioes(nova.regioes.filter(ehRegiao), nova.uf, nova.municipio))) as postgres.JSONValue;
  const digitos = somenteDigitos(nova.cnpj);
  const linhas = await tx<LinhaEmpresa[]>`
    insert into empresas (cnpj, razao_social, nome_fantasia, porte, uf, municipio, cnaes, regioes, areas, data_abertura,
                          endereco, cep, telefone, email_contato, teste)
    values (${digitos}, ${nova.razaoSocial}, ${nova.nomeFantasia}, ${nova.porte}, ${nova.uf}, ${nova.municipio},
            ${tx.json(cnaesJson)}, ${tx.json(regioesJson)}, ${tx.json(areasJson)}, ${nova.dataAbertura}, ${nova.endereco}, ${nova.cep},
            ${nova.telefone}, ${nova.email}, ${teste})
    returning ${colunas()}
  `;
  const empresa = linhas[0] ? converter(linhas[0]) : null;
  if (!empresa) throw new Error("A empresa não foi gravada");
  return empresa;
}

function traduzirErroCnpj(e: unknown): never {
  if (typeof e === "object" && e !== null && "constraint_name" in e && e.constraint_name === "empresas_cnpj_key") {
    throw new CnpjJaCadastrado();
  }
  throw e;
}

/** Cria a empresa e o primeiro dono dela na mesma transação (ou nenhum dos dois). */
export async function criarEmpresaComDono(
  nova: NovaEmpresa,
  dono: { nome: string; email: string; senhaHash: string },
  teste = false,
): Promise<{ empresa: Empresa; dono: Usuario }> {
  try {
    return await sql.begin(async (tx) => {
      const empresa = await inserirEmpresa(tx, nova, teste);
      const criado = await criarUsuario(
        { empresaId: empresa.id, nome: dono.nome, email: dono.email, papel: "dono", senhaHash: dono.senhaHash },
        tx as unknown as postgres.Sql,
      );
      return { empresa, dono: criado };
    });
  } catch (e) {
    return traduzirErroCnpj(e);
  }
}

/** Cria a empresa sem ninguém dentro: quem cuida dela entra depois, como gestor (usuario_empresas). */
export async function criarEmpresaSemDono(nova: NovaEmpresa, teste = false): Promise<Empresa> {
  try {
    return await sql.begin((tx) => inserirEmpresa(tx, nova, teste));
  } catch (e) {
    return traduzirErroCnpj(e);
  }
}

/** Desativada, ninguém da empresa entra. */
export async function definirEmpresaAtiva(id: string, ativa: boolean): Promise<boolean> {
  if (!FORMATO_ID.test(id)) return false;
  const r = await sql`update empresas set ativa = ${ativa} where id = ${id}`;
  return r.count > 0;
}

export interface EdicaoEmpresa {
  nomeFantasia: string | null;
  cnaes: CnaePerfil[];
  areas: Areas;
  radarTudoDoRamo: boolean;
  foco: string[];
  focoEvitar: string[];
}

/** Tela "Empresa" do dono: nome fantasia, CNAEs/frentes, onde atender e foco. O id é o da sessão. */
export async function atualizarPerfilEmpresa(empresaId: string, dados: EdicaoEmpresa): Promise<boolean> {
  if (!FORMATO_ID.test(empresaId)) return false;
  const cnaes = cnaesSchema.parse(dados.cnaes);
  const cnaesJson = JSON.parse(JSON.stringify(cnaes)) as postgres.JSONValue;
  const areas = normalizarAreas(dados.areas);
  const areasJson = JSON.parse(JSON.stringify(areas)) as postgres.JSONValue;
  // As regiões antigas seguem coerentes com as áreas para quem ainda as lê (conselheiro).
  const regioesJson = JSON.parse(JSON.stringify(regioesDasAreas(areas))) as postgres.JSONValue;
  const fantasia = dados.nomeFantasia?.trim() ? dados.nomeFantasia.trim().slice(0, 120) : null;
  const focoJson = JSON.parse(JSON.stringify(normalizarFoco(dados.foco))) as postgres.JSONValue;
  const evitarJson = JSON.parse(JSON.stringify(normalizarFoco(dados.focoEvitar))) as postgres.JSONValue;
  const r = await sql`
    update empresas
       set nome_fantasia = ${fantasia}, cnaes = ${sql.json(cnaesJson)}, regioes = ${sql.json(regioesJson)},
           areas = ${sql.json(areasJson)}, radar_tudo_do_ramo = ${dados.radarTudoDoRamo},
           foco = array(select jsonb_array_elements_text(${sql.json(focoJson)})),
           foco_evitar = array(select jsonb_array_elements_text(${sql.json(evitarJson)}))
     where id = ${empresaId}
  `;
  return r.count > 0;
}

export interface DadosProposta {
  responsavel: string | null;
  representanteCpf: string | null;
  representanteRg: string | null;
  dadosBancarios: string | null;
  /** Data URL PNG/JPEG */
  assinatura: string | null;
}

const FORMATO_ASSINATURA = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/;
const LIMITE_ASSINATURA = 280000;

function textoOuNulo(valor: string | null, limite: number): string | null {
  const t = valor?.trim() ?? "";
  return t === "" ? null : t.slice(0, limite);
}

/** Dados padrão da proposta (representante, banco, assinatura). O id é o da sessão. */
export async function atualizarDadosProposta(empresaId: string, dados: DadosProposta): Promise<boolean> {
  if (!FORMATO_ID.test(empresaId)) return false;
  const assinatura = dados.assinatura?.trim() ?? "";
  if (assinatura !== "" && (assinatura.length > LIMITE_ASSINATURA || !FORMATO_ASSINATURA.test(assinatura))) {
    throw new Error("Imagem de assinatura inválida");
  }
  const r = await sql`
    update empresas
       set responsavel = ${textoOuNulo(dados.responsavel, 120)},
           representante_cpf = ${textoOuNulo(dados.representanteCpf, 30)},
           representante_rg = ${textoOuNulo(dados.representanteRg, 30)},
           dados_bancarios = ${textoOuNulo(dados.dadosBancarios, 500)},
           assinatura = ${assinatura === "" ? null : assinatura}
     where id = ${empresaId}
  `;
  return r.count > 0;
}

/** Remove uma empresa sem dados (uso de limpeza de testes). Falha se ainda houver dados ligados a ela. */
export async function excluirEmpresaVazia(id: string): Promise<boolean> {
  if (!FORMATO_ID.test(id)) return false;
  const r = await sql`delete from empresas where id = ${id}`;
  return r.count > 0;
}

/** Imagem da assinatura (data URL) ou null. Separada do perfil para não pesar em toda leitura. */
export async function lerAssinatura(empresaId: string): Promise<string | null> {
  if (!FORMATO_ID.test(empresaId)) return null;
  const linhas = await sql<{ assinatura: string | null }[]>`select assinatura from empresas where id = ${empresaId}`;
  return linhas[0]?.assinatura ?? null;
}

/** Comissão padrão de quem opera as licitações (% sobre o bruto). Sem empresa ou sem valor, o padrão do sistema. */
export async function lerComissaoPadrao(empresaId: string): Promise<number> {
  if (!FORMATO_ID.test(empresaId)) return COMISSAO_AO_MARCAR;
  const linhas = await sql<{ comissao_percentual: string | number | null }[]>`
    select comissao_percentual from empresas where id = ${empresaId}`;
  const bruto = linhas[0]?.comissao_percentual;
  return normalizarComissao(bruto === null || bruto === undefined ? null : Number(bruto), COMISSAO_AO_MARCAR);
}

/** Grava a comissão padrão (0 a 30%). */
export async function gravarComissaoPadrao(empresaId: string, percentual: number): Promise<boolean> {
  if (!FORMATO_ID.test(empresaId) || !Number.isFinite(percentual)) return false;
  const valor = normalizarComissao(percentual);
  const r = await sql`update empresas set comissao_percentual = ${valor} where id = ${empresaId}`;
  return r.count > 0;
}
