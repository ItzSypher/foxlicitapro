-- "Não gostei" do Radar: a oportunidade sai do Radar da empresa inteira (some em "Para você" e em "Todas").
-- Aditiva e idempotente. RLS ligada e sem políticas: só o painel (conexão do servidor) lê e grava.
create table if not exists radar_descartes (
  empresa_id     uuid not null references empresas(id),
  oportunidade_id text not null,                          -- numeroControlePNCP (ou id do Alerta Licitação)
  usuario_id     uuid references usuarios(id) on delete set null,
  objeto         text not null default '',                -- guardado para listar o que foi tirado
  em             timestamptz not null default now(),
  primary key (empresa_id, oportunidade_id)
);
create index if not exists radar_descartes_em_idx on radar_descartes (empresa_id, em desc);
alter table radar_descartes enable row level security;
