import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Módulos CommonJS das regras de qualidade (origem: vibe-coding-toolkit 7ef68dd). Só esta pasta.
    files: ["scripts/quality/**/*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Pastas de ferramenta (fora do Git): cópias e saídas geradas, não são código do projeto.
    ".claude/**",
    "graphify-out/**",
  ]),
]);

export default eslintConfig;
