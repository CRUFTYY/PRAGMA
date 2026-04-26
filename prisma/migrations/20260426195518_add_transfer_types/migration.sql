-- Add transfer transaction types (additive only)
ALTER TYPE "transaction_type" ADD VALUE IF NOT EXISTS 'TRANSFER_OUT';
ALTER TYPE "transaction_type" ADD VALUE IF NOT EXISTS 'TRANSFER_IN';
