# PRO Upgrade Strategy — Feature Breakdown

**Date:** 2026-05-21  
**Status:** Planning  
**Target Release:** Phased (weekly rollout)

---

## Executive Summary

Upgrade PRAGMA PRO from $12/mes → $25-30/mes by adding pragmatic, high-value features that solve real user friction. Strategy: remove non-essential features from Free tier, add operationally-critical features to PRO.

**Principle:** PRO = tools to act + understand + plan. Free = view only.

---

## TIER 1 — Free Tier Restrictions

Features moving from Free → PRO (with graceful degradation for existing free users).

### 1.1 Investment Theses (Bitácora)

**Change:** Bitácora moves to PRO. Free users can **read-only** access existing theses.

| Aspect | Free | PRO |
|--------|------|-----|
| Create new thesis | ❌ | ✅ |
| View own theses | ✅ (read-only) | ✅ (edit) |
| Edit existing | ❌ | ✅ |
| Delete | ❌ | ✅ |
| Filter/search | ❌ | ✅ |

**DB Impact:** Add `is_pro_only` flag? No. Just check `is_pro` before POST/PATCH/DELETE in `/api/investment-theses`.

**UX:** 
- Free users see past theses greyed out ("Disponible en PRO")
- Button "Crear tesis" → "Desbloquear en PRO"
- Existing theses stay readable (don't break existing data)

**API Changes:**
- `POST /api/investment-theses` → 403 if !isPro
- `PATCH /api/investment-theses/:id` → 403 if !isPro
- `DELETE /api/investment-theses/:id` → 403 if !isPro

---

### 1.2 All Exportations

**Change:** Free tier = **view only**. No downloads at all.

| Aspect | Free | PRO |
|--------|------|-----|
| View portfolio in dashboard | ✅ | ✅ |
| Export CSV | ❌ | ✅ |
| Export JSON | ❌ | ✅ |
| Export Excel (smart) | ❌ | ✅ |
| Download historical data | ❌ | ✅ |

**UX:**
- Remove all "Download" buttons from Free dashboard
- Export section in Settings: "Exporta tus datos" → "Disponible en PRO"
- Toast on click: "Los exports están disponibles en plan PRO"

**API Changes:**
- `GET /api/export/*` → 403 if !isPro
- Remove download endpoints entirely for free users

---

### 1.3 Trading Sessions & Advanced Analytics

**Change:** Free can see basic session stats. PRO unlocks Sharpe, Sortino, Max Drawdown, Calmar ratio.

| Metric | Free | PRO |
|--------|------|-----|
| Total trades count | ✅ | ✅ |
| Total P&L | ✅ | ✅ |
| Avg trade size | ✅ | ✅ |
| **Sharpe Ratio** | ❌ | ✅ |
| **Sortino Ratio** | ❌ | ✅ |
| **Max Drawdown** | ❌ | ✅ |
| **Calmar Ratio** | ❌ | ✅ |
| Win rate % | ❌ | ✅ |
| Profit factor | ❌ | ✅ |

**DB/Calculation:**
- Add fields to `trading_sessions` table:
  ```sql
  sharpe_ratio DECIMAL(10,4)
  sortino_ratio DECIMAL(10,4)
  max_drawdown DECIMAL(10,4)
  calmar_ratio DECIMAL(10,4)
  win_rate DECIMAL(5,2)
  profit_factor DECIMAL(10,4)
  ```
- Compute on session creation/update (Prisma function)
- Cache for 1 hour

**UX:**
- PRO sees full metrics card
- Free sees "Métricas avanzadas disponibles en PRO" placeholder

---

## TIER 2 — PRO Features (New)

### 2.1 Live P&L with Real-Time Breakdown

**Current State:** Prices update via websocket. User sees portfolio 60s delayed (or 3s if configured).

**New Feature:** P&L updates at the same cadence as price refresh (3s or custom per user setting).

**What User Sees:**
```
TODAY'S P&L
┌─────────────────────────┐
│ Total: +$1,234 (+2.1%)  │
├─────────────────────────┤
│ GGAL    +$450   +0.8%   │
│ MERC    -$234   -1.2%   │
│ BONOS30 +$1,018 +0.3%   │
└─────────────────────────┘

THIS WEEK: +$3,456 (+4.2%)
THIS MONTH: +$1,234 (+1.9%)
```

**Implementation:**
- Already have websocket for prices (PriceProvider)
- Add M2M calculation on each tick:
  ```typescript
  currentValue = quantity * currentPrice
  pnl = currentValue - costBasis
  pnlPct = (pnl / costBasis) * 100
  ```
- Aggregate per asset class
- Store in React state, no DB writes (real-time, not persistent)
- Show only for PRO users

**Database:** No changes. Pure frontend calc.

**UX Placement:**
- Top card on dashboard (before portfolio list)
- Refresh rate matches user's configured price refresh (3s, 5s, 10s, etc.)
- Toggle: "Mostrar P&L en tiempo real" in settings

**Disclaimer:** Not needed here (it's just math on your own prices).

---

### 2.2 Goal Tracking & Progress

**Feature:** User sets investment goal. App tracks progress, shows if on-track, suggests monthly investment.

**User Journey:**
1. Click "New Goal" in dashboard
2. Enter: Target amount ($50,000) + Target date (Dec 31, 2026)
3. App calculates: "Necesitás +8.2% anual. Hoy vas +6.1%. Casi llegás."
4. Shows: "Invierte $200/mes adicionales para asegurar objetivo"
5. Auto-alert: "Bajaste 3% esta semana. Cuidado con el objetivo."

**Schema:**
```sql
CREATE TABLE IF NOT EXISTS goals (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id),
  name VARCHAR (255), -- "Jubilación", "Casa", etc.
  target_amount DECIMAL(15,2),
  target_date DATE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  is_active BOOLEAN DEFAULT true
);
```

**Calculation Logic:**
```typescript
daysRemaining = (targetDate - today) / 1000 / 86400
yearsRemaining = daysRemaining / 365
currentPortfolioValue = sumAllPositions()
neededValue = targetAmount
requiredAnnualReturn = (neededValue / currentPortfolioValue) ^ (1 / yearsRemaining) - 1

suggestedMonthlyInvestment = (targetAmount - currentPortfolioValue) / (yearsRemaining * 12)

onTrack = currentAnnualReturnYTD >= (requiredAnnualReturn * 0.95) // 95% threshold
```

**Dashboard Card:**
```
🎯 OBJETIVOS
┌──────────────────────────────────┐
│ Jubilación en Diciembre 2026     │
│ META: $50,000                    │
│ HOY: $32,100 (64%)               │
├──────────────────────────────────┤
│ ████████░░░░░░░░░░░░ 64%        │
├──────────────────────────────────┤
│ Necesitás: +8.2% anual           │
│ Vas: +6.1% anual                 │
│ Status: ⚠️ Cerca pero ajustado    │
├──────────────────────────────────┤
│ Suggerencia: Invertí $200/mes    │
└──────────────────────────────────┘
```

**Alerts:** (see section 2.6)
- "Perdiste $5k esta semana. Objetivo en riesgo."
- "¡Lograste +10% anual! Meta asegurada."

**Disclaimer:**
At bottom of goal card:
```
⚠️ AVISO LEGAL: Este cálculo es aproximado y no constituye 
asesoramiento financiero. El rendimiento pasado no garantiza 
resultados futuros. Consulta a un asesor antes de decisiones críticas.
```

---

### 2.3 Monthly Performance Report

**Feature:** Automated table showing month-by-month P&L.

**What User Sees:**
```
PERFORMANCE MENSUAL 2025

Mes         P&L        Retorno    Acumulado
─────────────────────────────────────────
Enero      +$1.234    +2.1%      +2.1%
Febrero    -$567      -0.9%      +1.2%
Marzo      +$2.100    +3.5%      +4.8%
Abril      +$890      +1.4%      +6.3%

Vs mes anterior: ↑ +45% mejor
```

**Implementation:**
```typescript
// For each month in year
const monthStart = new Date(year, month, 1)
const monthEnd = new Date(year, month + 1, 0)

const pnlStart = calculatePortfolioValue(monthStart)
const pnlEnd = calculatePortfolioValue(monthEnd)
const delta = pnlEnd - pnlStart
const returnPct = (delta / pnlStart) * 100
```

**Database:** No new table. Computed monthly from transaction history.

**UX:**
- Tab in dashboard: "Performance"
- Dropdown: Select year
- Table + line chart showing trend
- Sortable by month, P&L, return %

**Disclaimer:** None needed (it's historical fact).

---

### 2.4 What-If Calculator (Integrated)

**Feature:** Quick "scenario" calc without leaving dashboard. "Si GGAL sube a $150, ¿cuánto vale?"

**User Journey:**
1. Dashboard → "Calculadora What-If" section
2. Enter: Position/asset + price scenario
3. See instant result in dashboard currency

**UI:**
```
CALCULADORA WHAT-IF
┌──────────────────────────────────┐
│ Activo: [GGAL ▼]                 │
│ Tenés: 100 acciones              │
│ Compré a: $110                   │
├──────────────────────────────────┤
│ Si precio sube a: [$155_]         │
│ Valor: $15,500                   │
│ P&L: +$4,500 (+41%)              │
├──────────────────────────────────┤
│ Si precio baja a: [$90_]          │
│ Valor: $9,000                    │
│ P&L: -$2,000 (-18%)              │
├──────────────────────────────────┤
│ En ARS (dólar cripto): $4,805,000│
│ 💾 Guardar escenario               │
└──────────────────────────────────┘
```

**Features:**
- Auto-detect positions (dropdown)
- Multi-currency support (USD/ARS con rate selector)
- Save scenarios ("Bull case", "Bear case", etc.)
- Saved scenarios persist in localStorage

**Implementation:**
```typescript
newValue = quantity * scenarioPrice
newPnL = newValue - costBasis
newPnLPct = (newPnL / costBasis) * 100
inArs = newValue * exchangeRate
```

**Database:** Save scenarios to new table:
```sql
CREATE TABLE IF NOT EXISTS price_scenarios (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  asset_symbol VARCHAR(20),
  scenario_name VARCHAR(100), -- "Bull case", etc.
  hypothetical_price DECIMAL(15,6),
  created_at TIMESTAMPTZ DEFAULT now()
);
```

**Disclaimer:** None needed (it's a calculator, not advice).

---

### 2.5 Event Calendar (Dividends, Coupons, Maturities)

**Feature:** See when your bonds mature, when companies pay dividends, upcoming coupons.

**What User Sees:**
```
CALENDARIO DE EVENTOS

Mayo 2025
┌──────────────────────────┐
│ 15 GGAL paga cupón       │ 📧 Recordar
│ 20 YPFD dividendo        │ 📧 Recordar
├──────────────────────────┤
Junio 2025
│ 5 BONOS30 vence          │ ⚠️ Vencimiento
│ 18 GGAL cupón            │ 📧 Recordar
└──────────────────────────┘
```

**Data Sources (Hybrid):**
1. **API (automatic):** If we have coupon calendar API (ej: MERVAL data)
2. **Manual override:** User can add/edit event manually ("Espero dividendo de broker X")

**Schema:**
```sql
CREATE TABLE IF NOT EXISTS portfolio_events (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  asset_symbol VARCHAR(20),
  event_type ENUM('DIVIDEND', 'COUPON', 'MATURITY', 'OTHER'),
  event_date DATE,
  expected_amount DECIMAL(15,2) NULL, -- Si conocés
  source ENUM('API', 'MANUAL'),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

**Alerts:** (see section 2.6)
- 7 days before: "YPFD paga dividendo en 7 días"
- Day of: "BONOS30 vence hoy"

**UX:**
- Calendar view (month grid)
- List view (sorted by date)
- Filter by event type
- Add manual event button

**Disclaimer:** None (it's a calendar).

---

### 2.6 Contextual Alerts (Advanced)

**Current State:** Price alerts only ("GGAL if price > $150").

**New Feature:** Portfolio-level alerts.

**Types:**
```
1. Portfolio total: "Si patrimonio < $20,000 avísame"
2. Concentration: "Si estoy >70% en acciones avísame"
3. Position drawdown: "Si una posición baja >20% avísame"
4. Goal deviation: "Si salgo del objetivo >5% avísame"
5. Custom: User-defined thresholds
```

**Schema:**
```sql
CREATE TABLE IF NOT EXISTS portfolio_alerts (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  alert_type ENUM('TOTAL_VALUE', 'CONCENTRATION', 'POSITION_DRAWDOWN', 'GOAL_DEVIATION', 'CUSTOM'),
  condition VARCHAR(255), -- "patrimonio < 20000", etc.
  threshold DECIMAL(15,2),
  notification_channels JSON, -- ["email", "push", "in_app"]
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

**Notifications:**
- **In-app:** Toast + badge on alert icon
- **Email:** Daily digest (if user opts in)
- **Push:** Mobile notification (if enabled)
- **Configurable:** User chooses which channels per alert

**UX:**
```
ALERTAS AVANZADAS

Alert 1:
├─ Tipo: Patrimonio total
├─ Condición: < $20,000
├─ Canales: [✓] Email [✓] Push [ ] In-app
├─ Estado: Activo
└─ Eliminar

Alert 2:
├─ Tipo: Concentración
├─ Condición: > 70% en acciones
├─ Canales: [✓] In-app [✓] Email [ ] Push
├─ Estado: Activo
└─ Eliminar

[+ Crear alerta nueva]
```

**Implementation:**
- Check alerts daily (cron job: `/api/cron/check-portfolio-alerts`)
- Only send if condition true AND not sent in last 24h (avoid spam)
- Track last sent time in DB

**Disclaimer:** None needed (it's just a notification).

---

### 2.7 Smart Export (Customizable)

**Current:** No export for free users. PRO gets basic CSV.

**New:** Customizable export with templates.

**Templates:**

**A) Para Contador:**
```csv
Fecha,Activo,Tipo,Cantidad,Precio,Moneda,Comisión,Resultado,Impuesto_Estimado
2025-01-15,GGAL,VENTA,100,135.50,USD,15.00,5000.00,1200.00
```
- Columnas: Fecha, activo, tipo transacción, cantidad, precio, comisión, P&L, impuesto estimado
- Para presentar en Bienes Personales

**B) Para Broker:**
```csv
Símbolo,Tipo,Cantidad,Precio,Fecha
GGAL,VENTA,100,135.50,2025-01-15
```
- Columnas: Solo lo que el broker necesita para ejecutar
- Para importar a IOL/Balanz/etc.

**C) Para Análisis Personal:**
```csv
Fecha,Activo,Tipo,Cantidad,Precio,Comisión,CostoBase,PnL,Retorno%,Tesis,Notas
2025-01-15,GGAL,VENTA,100,135.50,15.00,11000,5000,45.5%,"Tomé ganancias","Seguí por noticia de..."
```
- Todo: notas, tesis, análisis completo

**D) Custom:**
- User selects columns (checkboxes)
- Choose format (CSV, Excel, JSON)
- Download

**UX:**
```
EXPORTAR DATOS

Elige plantilla:
[ ] Para Contador
[ ] Para Broker
[ ] Para Análisis
[✓] Personalizado

Columnas a incluir:
[✓] Fecha
[✓] Activo
[✓] Tipo
[✓] Cantidad
[✓] Precio
[✓] Comisión
[✓] P&L
[ ] Tesis
[✓] Notas

Formato:
( ) CSV
(✓) Excel
( ) JSON

[Descargar]
```

**Implementation:**
- Backend: Generate pivot table based on selected columns
- Frontend: Use library (papaparse for CSV, exceljs for Excel, JSON.stringify)
- File naming: `pragma-export-YYYY-MM-DD.csv`

**Disclaimer:** None (it's just your data).

---

## DISCLAIMER STRATEGY

**Principle:** Short, legal, no scaremongering. Place where needed.

### 2.7.1 Disclaimer Text

```
⚠️ AVISO LEGAL: Los cálculos y proyecciones en PRAGMA son 
aproximados y educacionales. No constituyen asesoramiento 
financiero ni legal. PRAGMA no se responsabiliza por pérdidas 
basadas en esta información. Consulta un asesor profesional 
antes de decisiones financieras críticas.
```

### 2.7.2 Where to Place

**Per-Feature:**
- Goal Tracking → Bottom of goal card
- Performance Report → Footer of exported report
- What-If Calculator → Below results
- Smart Export (Tax template) → Top of download modal

**Global:**
- Footer of all PDF exports
- Settings → Legal → Full disclaimer
- Onboarding (one-time): "Entendido" checkbox

**Not needed:**
- Live P&L (it's just math)
- Alerts (it's notifications)
- Calendar (it's a calendar)
- Investment Theses (it's notes)

---

## PRICING & POSITIONING



---

## ROLLOUT PLAN

**Phase 1 (Week 1-2):** Free tier restrictions
- Remove export buttons
- Bitácora → read-only for free
- Trading sessions → hide advanced metrics
- Communication: "Más features en PRO"

**Phase 2 (Week 3):** Live P&L
- Enable for PRO users
- Test at scale
- Gather feedback

**Phase 3 (Week 4):** Impuestos + Performance Report
- Calculate running total
- Monthly breakdown
- Disclaimer placement

**Phase 4 (Week 5):** Goals + Smart Alerts
- Goal creation UI
- Alert logic + notifications
- Test notification channels

**Phase 5 (Week 6):** What-If + Calendar + Export
- What-If calculator
- Event calendar (API setup)
- Smart export templates

**Phase 6 (Week 7):** Refinement
- Bug fixes
- UX polish
- Promotional assets

---

## FAQ

**Q: What happens to free users who currently have exported data?**  
A: They keep access to view. Downloads blocked going forward.

**Q: Can free users still create price alerts?**  
A: No. Remove price_alerts endpoint for free users (already gated in backend).

**Q: What if user downgrades from PRO to free?**  
A: Goals/scenarios stay in DB (read-only). They don't lose data.

**Q: How do we handle legal liability for tax estimates?**  
A: Strong disclaimer. Not tax advice. Recommend accountant verification.

**Q: Can users schedule alerts (send at 9am every day)?**  
A: Phase 1 = static alerts. Phase 2 = scheduled alerts if needed.

---

## Success Metrics

Track after rollout:
- **Conversion:** Free → PRO signup rate (target: 3-5% → 8-10%)
- **Retention:** PRO churn rate (target: <5% monthly)
- **Engagement:** % of PRO users using each feature (target: >60% per feature)
- **NPS:** Net promoter score (target: >50)
- **ARPU:** Average revenue per user (current: ~$1/month → target: $4-5/month)

---

## Technical Debt / Dependencies

- **WebSocket stability:** Ensure price feed doesn't lag. (Already done per P4)
- **Exchange rate API:** For What-If currency conversion. Use existing provider.
- **Coupon calendar API:** Research MERVAL API or manual data source.
- **Notification service:** Email (SendGrid?), push (Firebase?). Already in place?
- **Export libraries:** papaparse (CSV), exceljs (Excel), already in deps?

---

## Files to Create/Modify

| File | Change | Owner |
|------|--------|-------|
| `src/lib/pricing.ts` | Add PRO price constant | Backend |
| `src/app/api/investment-theses/*` | Add isPro checks | Backend |
| `src/app/api/export/*` | Add isPro checks | Backend |
| `src/app/api/goals/*` | New endpoints (CRUD) | Backend |
| `src/app/api/portfolio-alerts/*` | New endpoints (CRUD) | Backend |
| `src/app/api/price-scenarios/*` | New endpoints (CRUD) | Backend |
| `src/app/api/portfolio-events/*` | New endpoints (CRUD) | Backend |
| `src/components/dashboard/pro/*` | New PRO components | Frontend |
| `src/context/pro-context.tsx` | PRO feature flags | Frontend |
| `prisma/schema.prisma` | New tables (goals, alerts, scenarios, events) | DB |
| `prisma/migrations/*` | Create tables | DB |
| `.env.example` | Add new vars if needed | DevOps |

---

## Questions / Next Steps

1. **Start date?** When to begin development?
2. **Team allocation?** Who owns each phase?
3. **Testing?** Beta group before full rollout?
4. **Communication?** When/how to announce to users?
5. **Pricing page?** Update immediately or soft launch?

---

**Document Version:** 1.0  
**Last Updated:** 2026-05-21  
**Status:** Ready for implementation planning
