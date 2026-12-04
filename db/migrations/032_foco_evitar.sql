-- Termos que a empresa NÃO quer ver no Radar: objeto com um deles sai (nota zero). Mesmo formato do foco.
-- Aditiva e idempotente.
alter table empresas add column if not exists foco_evitar text[] not null default '{}';
