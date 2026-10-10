import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Deuda conocida (~320 casos): advertencia para irla bajando sin bloquear deploys.
      "@typescript-eslint/no-explicit-any": "warn",
      // 19 casos, la mayoría hidratación desde localStorage; migrar caso por caso.
      "react-hooks/set-state-in-effect": "warn",
      // Comillas dentro de texto JSX: React las renderiza bien; solo ruido.
      "react/no-unescaped-entities": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
