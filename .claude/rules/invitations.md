# Sistema de Códigos de Invitación

## Descripción
Sistema para gestionar códigos de invitación con descuentos personalizados y validez temporal. Permite a los usuarios registrarse con un código para obtener descuentos en su plan PRO.

## Características

### Para Administradores
- Panel de control en `/admin/invitations`
- Crear, editar y eliminar códigos de invitación
- Configurar:
  - Código único
  - Porcentaje de descuento (0-100%)
  - Duración del descuento (en meses)
  - Máximo de usos (opcional)
  - Fecha de expiración (opcional)
  - Descripción

### Para Usuarios
- Usar código en checkout para obtener descuento
- Descuento se aplica automáticamente durante N meses desde la primera suscripción
- El descuento expira después del período especificado

## Base de Datos

### Tabla: `invitation_codes`
```sql
- id (UUID)
- code (String, unique)
- discount_pct (Decimal)
- validity_months (Int)
- is_active (Boolean)
- created_at (DateTime)
- expires_at (DateTime, nullable)
- max_uses (Int, nullable)
- used_count (Int)
- description (String, nullable)
```

### Tabla: `user_invitations`
```sql
- id (UUID)
- user_id (UUID, unique)
- invitation_code_id (UUID)
- applied_at (DateTime)
- applied_monthly_price (Decimal)
- discount_applied_pct (Decimal)
- validity_months (Int)
- expires_at (DateTime)
```

## API Endpoints

### Cliente (Público)
- `GET /api/invitations/validate?code=CODE`
  - Valida un código de invitación
  - Retorna: `{ valid, discountPct, validityMonths, description, error }`

### Admin
- `GET /api/admin/invitation-codes`
  - Lista todos los códigos (admin only)

- `POST /api/admin/invitation-codes`
  - Crea nuevo código (admin only)
  - Body: `{ code, discountPct, validityMonths, maxUses?, expiresAt?, description? }`

- `PATCH /api/admin/invitation-codes/[id]`
  - Edita código (admin only)

- `DELETE /api/admin/invitation-codes/[id]`
  - Elimina código (admin only)

### Checkout
- `POST /api/checkout`
  - Ahora acepta `invitationCode` en el body
  - Aplica descuento automáticamente si es válido

## Flujo de Usuario

1. Usuario entra a `/pricing` con URL como `?code=EARLY2025`
2. El código se valida automáticamente
3. Se muestra el descuento
4. Usuario procede a checkout
5. El descuento se aplica al precio
6. Después del pago exitoso, el código se registra en `user_invitations`
7. El descuento es válido por N meses desde la fecha de aplicación

## Seguridad

- Solo administradores pueden crear/editar/eliminar códigos
- La validación se hace tanto en frontend (UX) como en backend (seguridad)
- Cada usuario solo puede usar UN código de invitación
- Se registra automáticamente quién usó cada código

## Casos de Uso

### Descuento Early Bird
- Código: `EARLY2025`
- Descuento: 30%
- Duración: 3 meses
- Máx. usos: 100
- Descripción: "Descuento para usuarios early bird"

### Referral Program (Futuro)
- Se puede extender para soportar referral links
- Agregar campo `referrer_user_id` en `user_invitations`
- Permitir que cualquier usuario PRO genere su propio código

## Próximas Iteraciones

1. Sistema de afiliados para usuarios PRO
   - Cada usuario PRO puede generar su código personal
   - Comisión automática por cada referral exitoso
   - Dashboard de estadísticas de referrals

2. Analytics
   - Gráficos de uso de códigos
   - ROI por código
   - Conversión por código

3. Automatización
   - Crear códigos automáticamente para eventos/campañas
   - Expiración automática de códigos
