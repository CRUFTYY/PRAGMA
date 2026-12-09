
## CRITICAL RULE
JAMÁS BORRAR LA BASE DE DATOS. JAMÁS HACER ALGO QUE PUEDA BORRAR LOS DATOS O CUALQUIER COSA DE LOS USUARIOS. Regla inquebrantable: siempre proteger los datos de producción y los perfiles/portafolios de los usuarios.

## Transiciones de página globales
Todo cambio de página o clic en un enlace que salga de la ruta actual (footer, legales/descargo, contacto, FAQ, blog, herramientas, auth, dashboard y enlaces externos en la misma pestaña) debe ejecutar la transición global de `PageTransitionProvider` (`src/components/page-transition-provider.tsx`, montado en `src/components/providers.tsx`). Para navegación imperativa, usar `usePageTransition().navigate(href)` y evitar providers duplicados en layouts hijos. Regla completa en `.agents/rules/page-transitions.md`.
