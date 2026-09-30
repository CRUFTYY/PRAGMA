# Mapa de datos personales

Fecha: 2026-09-30. Fuente: `prisma/schema.prisma`. Regla cero del repositorio: ningún campo ni dato existente se elimina; los campos marcados "revisar" solo dejan de solicitarse o escribirse en registros nuevos si el titular así lo decide.

## Cuenta y perfil (`profiles`)
| Campo | Finalidad | Necesario | Nota |
|-------|-----------|-----------|------|
| id, email | Identificar la cuenta, iniciar sesión, enviar alertas y copias de seguridad | Sí | El email lo entrega el login con Google |
| full_name, avatar_url | Mostrar nombre e imagen en la interfaz | No estrictamente | Revisar: se copian del perfil de Google al registrarse (`handle_new_user`) |
| username, website | Perfil público opcional | No | Revisar si se usan; no vi pantallas que los pidan |
| privacy_mode, preferred_fx, backup_timezone, risk_profile, has_seen_onboarding, diagnostic_sync | Preferencias de la interfaz | Sí (preferencias elegidas por el usuario) | |
| telemetry_enabled | Consentimiento de telemetría | Sí | Desde la migración 07 nace en FALSE para cuentas nuevas |
| last_seen | Actividad reciente | No estrictamente | Revisar finalidad; es dato de comportamiento |
| is_pro, pro_expires_at, mp_subscription_id | Estado de la suscripción | Sí | |
| referred_by_code | Aplicar código de invitación | Solo si se usa un código | |
| backup_enabled | Enviar copia de seguridad por email | Sí (opción del usuario) | |

## Datos financieros cargados por el usuario
`portfolios`, `transactions`, `investment_theses`, `price_alerts`, `portfolio_alerts`, `price_scenarios`, `portfolio_events`, `position_orders`, `trading_sessions`, `investment_funds`, `fund_assets`, `goals`, `notifications`, `expenses`, `diagnostic_wallets`, `commercial_products`: los ingresa el propio usuario para usar las funciones del servicio. Son datos patrimoniales; conviene tratarlos como sensibles a efectos de seguridad aunque la ley aplicable no los califique así (verificar). No se sincronizan con bancos ni brokers.

## Pagos (`payments`, `user_invitations`)
Estado, monto, moneda, referencia externa de Mercado Pago y descuento aplicado. No se guardan datos de tarjeta. Conservar por el plazo que exija la normativa contable y fiscal aplicable (verificar con contador).

## Aceptaciones legales (`legal_acceptances`)
Documento, versión, origen y fecha por usuario. Evidencia de consentimiento; sin clave foránea para que sobreviva a operaciones sobre `profiles`.

## No es dato personal de usuarios
`system_settings`, `invitation_codes`.

## Proveedores que reciben datos
Supabase (base y autenticación), Vercel (alojamiento), Mercado Pago (cobros), Google (login, Gmail para el formulario de contacto, Tag Manager solo con consentimiento). Ver la Política de Privacidad.

## Login con Google
`signInWithOAuth` se invoca sin scopes adicionales (`src/components/auth-button.tsx`), por lo que se usan los valores por defecto de Supabase para Google. Qué permisos concretos se solicitan depende de la configuración del proveedor en el panel de Supabase y de Google Cloud; no puedo verificarlo desde el código. Confirmar que solo se piden email y perfil básico.
