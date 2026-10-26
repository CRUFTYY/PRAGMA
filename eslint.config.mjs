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
      // Rendimiento sin GPU (ver .claude/rules/performance.md): los componentes
      // animados usan `m` dentro de <LazyMotion> para que las features de
      // Framer Motion no viajen en el JS inicial.
      "no-restricted-imports": ["error", {
        paths: [{
          name: "framer-motion",
          importNames: ["motion"],
          message: "Usá `m` (LazyMotion en components/providers.tsx) y los presets de @/lib/motion.",
        }],
      }],
      // transition-all anima cualquier propiedad que cambie (layout incluido).
      "no-restricted-syntax": ["error", {
        selector: ":matches(Literal[value=/transition-all/], TemplateElement[value.raw=/transition-all/])",
        message: "Prohibido transition-all: declarar solo las propiedades que cambian (transition-colors, transition-opacity, transition-transform).",
      }, {
        selector: "JSXAttribute[name.name='mode'][value.value='wait']",
        message: "AnimatePresence mode=\"wait\" retrasa el contenido nuevo hasta que termina la salida: usar \"popLayout\" o el modo por defecto.",
      }],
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
