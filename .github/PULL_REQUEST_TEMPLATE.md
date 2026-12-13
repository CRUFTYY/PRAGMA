## Change Summary / Resumen del cambio

<!-- Explain what this Pull Request solves or introduces and why it is needed. / Explicá qué resuelve o incorpora este PR y por qué es necesario. -->

- **Related Issue / Issue relacionado:** #<!-- issue number if applicable / número de issue si aplica -->

## Change Type / Tipo de cambio

- [ ] Bug fix / Corrección de error (`fix`)
- [ ] Enhancement or feature / Mejora o nueva funcionalidad (`feat`)
- [ ] Financial engine or formula audit / Auditoría o ajuste en motor financiero (`src/lib/`)
- [ ] Accessibility, performance, or Obsidian Editorial UI / Accesibilidad, rendimiento o interfaz
- [ ] Documentation or tests / Documentación o pruebas (`docs` / `e2e`)

## Mandatory Technical Verification / Verificación técnica obligatoria

- [ ] **Financial precision / Precisión monetaria:** All monetary math uses `decimal.js` (no native JS float arithmetic). / Todo cálculo financiero involucrado utiliza `decimal.js`.
- [ ] **Security & privacy / Seguridad y privacidad:** Respects Supabase RLS, validates inputs with Zod, never leaks secrets or calls rate-limited APIs from the client, and honors `privacyMode` (`pv2-sensitive`). / Respeta RLS, valida con Zod, no expone claves y honra `privacyMode`.
- [ ] **Performance & transitions / Rendimiento y transiciones:** Introduces no `transition-all`, uses `m.` inside `LazyMotion`, and respects `PageTransitionProvider`. / Sin `transition-all`, usa `m.` y respeta transiciones globales.
- [ ] **Local checks / Verificación local:** Ran `npm run lint`, `npm run typecheck`, and `npm run build` with zero errors. / Ejecuté `lint`, `typecheck` y `build` sin errores.
- [ ] **License & contribution terms / Licencia y contribución:** I have read and accept the proprietary terms in [LICENSE](../LICENSE) and the contributor IP grant in [CONTRIBUTING.md](../CONTRIBUTING.md). / Leí y acepto los términos de `LICENSE` y la cesión de derechos en `CONTRIBUTING.md`.

## Screenshots or Evidence (if UI changed) / Capturas o evidencia (si modifica UI)

<!-- Attach desktop & mobile screenshots if applicable. / Adjuntá capturas en desktop y móvil si corresponde. -->
