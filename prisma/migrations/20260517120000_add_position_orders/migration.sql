-- Position conditional orders (Take Profit / Stop Loss). Strictly additive.
-- No existing tables or columns are modified.

CREATE TYPE "position_order_kind" AS ENUM ('TAKE_PROFIT', 'STOP_LOSS');
CREATE TYPE "position_order_status" AS ENUM ('PENDING', 'TRIGGERED', 'CANCELLED', 'FAILED');

CREATE TABLE "position_orders" (
    "id"                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id"             UUID NOT NULL,
    "portfolio_id"        UUID NOT NULL,
    "asset_symbol"        TEXT NOT NULL,
    "asset_type"          TEXT NOT NULL,
    "is_short"            BOOLEAN NOT NULL DEFAULT false,
    "kind"                "position_order_kind"   NOT NULL,
    "status"              "position_order_status" NOT NULL DEFAULT 'PENDING',
    "trigger_price"       NUMERIC NOT NULL,
    "close_percentage"    NUMERIC NOT NULL DEFAULT 100,
    "level"               SMALLINT NOT NULL DEFAULT 1,
    "label"               TEXT,
    "source_transaction_id" UUID,
    "executed_transaction_id" UUID,
    "executed_price"      NUMERIC,
    "executed_quantity"   NUMERIC,
    "created_at"          TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
    "triggered_at"        TIMESTAMPTZ(6),
    "cancelled_at"        TIMESTAMPTZ(6),
    "last_error"          TEXT,
    CONSTRAINT "position_orders_close_pct_chk" CHECK ("close_percentage" > 0 AND "close_percentage" <= 100),
    CONSTRAINT "position_orders_trigger_chk" CHECK ("trigger_price" > 0)
);

CREATE INDEX "idx_position_orders_user_status" ON "position_orders" ("user_id", "status");
CREATE INDEX "idx_position_orders_symbol_status" ON "position_orders" ("asset_symbol", "status");
CREATE INDEX "idx_position_orders_portfolio" ON "position_orders" ("portfolio_id");
