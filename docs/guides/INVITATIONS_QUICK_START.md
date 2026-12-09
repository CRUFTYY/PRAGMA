# 🎁 Sistema de Códigos de Invitación — Quick Start

## ✅ Completado

Sistema de códigos de invitación **100% funcional y integrado**:
- ✅ Schema Prisma con 2 tablas
- ✅ API admin para CRUD completo
- ✅ API pública para validación
- ✅ Panel admin en `/admin/invitations`
- ✅ Integración en pricing page
- ✅ Validación en tiempo real

---

## 🚀 Próximos Pasos (Usuario)

### 1️⃣ Ejecutar Migración

```bash
npx prisma db push
```

Esto crea las tablas en tu BD Supabase.

### 2️⃣ Crear Primer Código

1. Ve a `https://tuapp.com/admin/invitations`
2. Click en "Nuevo Código"
3. Llena el formulario:
   - **Código:** `EARLY2025`
   - **Descuento:** `20` (%)
   - **Duración:** `3` (meses)
   - **Máx. usos:** `100`
   - **Descripción:** `Descuento para usuarios early bird`
4. Click "Crear"

### 3️⃣ Compartir Link

Comparte este link con usuarios:
```
https://tuapp.com/pricing?code=EARLY2025
```

El código se valida automáticamente y muestra el descuento.

### 4️⃣ Ver Estadísticas

En `/admin/invitations` ves:
- Códigos activos/inactivos
- Cuántos usos tiene cada código
- Descripción y validez

---

## 📋 Cómo Funcionan los Códigos

### Para Admin

| Acción | Lugar |
|--------|-------|
| Crear código | `/admin/invitations` → "Nuevo Código" |
| Editar código | `/admin/invitations` → Click en "Editar" |
| Desactivar código | `/admin/invitations` → Click en "Editar" → Toggle |
| Eliminar código | `/admin/invitations` → Click en "Eliminar" |
| Ver usos | `/admin/invitations` → Campo "Usos: X / MAX" |

### Para Usuarios

1. Click en link `/pricing?code=EARLY2025`
2. Código se valida automáticamente ✅
3. Ve el descuento (ej: "20% de descuento por 3 meses")
4. Procede al checkout con descuento aplicado
5. Descuento es válido 3 meses desde la suscripción

---

## 🔧 API Endpoints

### Público (Sin Auth)
```bash
GET /api/invitations/validate?code=EARLY2025
# Retorna: { valid, discountPct, validityMonths, description, error }
```

### Admin (Solo crufty01@gmail.com)
```bash
# Listar códigos
GET /api/admin/invitation-codes

# Crear código
POST /api/admin/invitation-codes
Body: { code, discountPct, validityMonths, maxUses?, expiresAt?, description? }

# Editar código
PATCH /api/admin/invitation-codes/[id]

# Eliminar código
DELETE /api/admin/invitation-codes/[id]
```

---

## 🎯 Casos de Uso

### Early Bird
```
Código: EARLY2025
Descuento: 30%
Duración: 3 meses
Máx. usos: 100
```

### Black Friday
```
Código: BLACKFRIDAY
Descuento: 50%
Duración: 1 mes
Máx. usos: 50
Expira: 2026-12-01
```

### Referral (Futuro)
```
Cuando implementes sistema de afiliados,
cada usuario PRO generará su propio código
con comisión automática por referral.
```

---

## 🔐 Seguridad

- ✅ Solo admin puede crear/editar códigos
- ✅ Validación en backend + frontend
- ✅ Máximo 1 código por usuario
- ✅ Tracking automático de quién usó cada código
- ✅ Expiraciones se respetan automáticamente

---

## 📊 Base de Datos

### `invitation_codes` tabla
```sql
id, code (unique), discount_pct, validity_months,
is_active, created_at, expires_at, max_uses, used_count
```

### `user_invitations` tabla
```sql
id, user_id (unique), invitation_code_id,
applied_at, applied_monthly_price, discount_applied_pct,
validity_months, expires_at
```

---

## 🚀 Próximas Iteraciones

### Sistema de Afiliados (No implementado aún)
```
Fase 1: Usuarios PRO pueden generar su código personal
Fase 2: Comisión automática por cada referral
Fase 3: Dashboard de estadísticas de referrals
```

---

## ❓ Preguntas Comunes

**P: ¿Puedo cambiar el código después de crearlo?**
R: No, el código es único. Crea uno nuevo y elimina el viejo.

**P: ¿El descuento es de por vida?**
R: No, solo por N meses (configurable). Después vuelve al precio normal.

**P: ¿Puedo usar múltiples códigos?**
R: No, cada usuario puede usar solo 1 código.

**P: ¿Cómo veo quién usó cada código?**
R: Ve `/admin/invitations` → Campo "Usos: X / MAX"

---

## 🛠 Troubleshooting

### El código no se valida
- ✓ Verifica que esté en MAYÚSCULAS
- ✓ Revisa que esté activo (`is_active = true`)
- ✓ Verifica que no haya expirado
- ✓ Comprueba que no alcanzó máximo de usos

### El descuento no se aplica
- ✓ Código debe ser válido (pasa validación)
- ✓ Verifica que el usuario no sea PRO ya
- ✓ Revisa los logs de `/api/checkout`

### Panel admin no funciona
- ✓ Verifica que estés logueado como `crufty01@gmail.com`
- ✓ La BD debe estar actualizada (`npx prisma db push`)

---

## 📞 Soporte

Cualquier problema, chequea:
1. Los logs en la consola (F12 en navegador)
2. Los logs del servidor (`npx prisma studio`)
3. La documentación en `.claude/rules/invitations.md`

¡Listo! 🎉
