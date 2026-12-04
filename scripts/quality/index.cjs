"use strict";

// Regras de qualidade (max-lines, no-direct-console, no-direct-data-access).
// Origem: vibe-coding-toolkit, revisão 7ef68dd, templates/eslint/eslint-rules/. Cópia sem alterações de lógica.
// Não ligadas ao eslint.config.mjs: hoje existem 36 arquivos acima de 350 linhas e 157 console.* sem logger
// (propostas separadas, ver docs/quality.md). Self-check: node scripts/quality/verify.mjs

const {
  maxLines,
  noDirectConsole,
  noDirectDataAccess,
} = require("./core-rules.cjs");

module.exports = {
  rules: {
    "max-lines": maxLines,
    "no-direct-console": noDirectConsole,
    "no-direct-data-access": noDirectDataAccess,
  },
};
