// Regras tipadas de segurança assíncrona (no-floating-promises e no-misused-promises).
// Rodam à parte do lint rápido: `npm run lint:typed`. Estende eslint.config.mjs sem alterar nada dele.
// Origem: vibe-coding-toolkit, revisão 7ef68dd (templates/eslint/next.typed.config.mjs.example), adaptado
// para a estrutura sem src/ deste projeto. Contagem e plano de redução em docs/quality.md.
import defaultConfig from "./eslint.config.mjs";

const config = [
  ...defaultConfig,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Medido em 04/12/2026: 0 violações, então já nasce como erro.
      "@typescript-eslint/no-floating-promises": "error",
      // Medido em 04/12/2026: 11 violações legadas (components/). Fica "warn" até zerar; depois vira "error".
      // Plano de redução em docs/quality.md.
      "@typescript-eslint/no-misused-promises": "warn",
    },
  },
];

export default config;
