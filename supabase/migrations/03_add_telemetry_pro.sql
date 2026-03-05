-- Add telemetry_enabled and is_pro columns to profiles
-- This matches the Prisma Schema updates for tracking user preferences and Pragma PRO status.

ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS telemetry_enabled BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS is_pro BOOLEAN DEFAULT FALSE;
