-- Trading sessions — strictly additive

CREATE TABLE "trading_sessions" (
    "id"           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id"      UUID NOT NULL,
    "name"         TEXT NOT NULL,
    "trades"       JSONB NOT NULL DEFAULT '[]',
    "stats"        JSONB NOT NULL DEFAULT '{}',
    "adv_stats"    JSONB NOT NULL DEFAULT '{}',
    "total_pnl"    NUMERIC,
    "trades_count" INT,
    "created_at"   TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
    "updated_at"   TIMESTAMPTZ(6) NOT NULL DEFAULT now()
);

CREATE INDEX "idx_trading_sessions_user" ON "trading_sessions" ("user_id");
