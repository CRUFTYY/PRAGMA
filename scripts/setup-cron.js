#!/usr/bin/env node

/**
 * Setup pg_cron jobs in Supabase
 * Run: node scripts/setup-cron.js
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const SQL = `
-- Enable pg_cron and http extensions
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS http;

-- Schedule check-alerts cron job (every 5 minutes)
SELECT cron.schedule(
  'check_price_alerts',
  '*/5 * * * *',
  'SELECT http_post(
    ''https://pragma.investments/api/cron/check-alerts'',
    json_build_object(),
    json_build_object(''Authorization'', ''Bearer pragma-alerts-cron-2024'')::jsonb
  )'
);

-- Schedule backup cron job (daily at 3:00 AM UTC)
SELECT cron.schedule(
  'backup_users_daily',
  '0 3 * * *',
  'SELECT http_post(
    ''https://pragma.investments/api/cron/backup'',
    json_build_object(),
    json_build_object(''Authorization'', ''Bearer pragma-alerts-cron-2024'')::jsonb
  )'
);

-- Verify jobs are scheduled
SELECT jobname, schedule, command FROM cron.job;
`;

async function setup() {
  console.log('🔄 Setting up pg_cron jobs in Supabase...');

  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      sql: SQL
    });

    if (error) {
      // Fallback: try using raw execute if available
      console.log('⚠️  rpc execute_sql not available, provide SQL manually:');
      console.log('\n📋 Copy this SQL to Supabase SQL Editor:');
      console.log('─'.repeat(60));
      console.log(SQL);
      console.log('─'.repeat(60));
      process.exit(1);
    }

    console.log('✅ pg_cron jobs setup successfully!');
    console.log('\n📌 Scheduled jobs:');
    console.log('  1. check_price_alerts → every 5 minutes');
    console.log('  2. backup_users_daily → 3:00 AM UTC daily');
  } catch (err) {
    console.error('❌ Error:', err.message);
    console.log('\n📋 Run this SQL manually in Supabase SQL Editor:');
    console.log('─'.repeat(60));
    console.log(SQL);
    console.log('─'.repeat(60));
    process.exit(1);
  }
}

setup();
