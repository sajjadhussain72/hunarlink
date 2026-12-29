import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function addColumns() {
  const client = await pool.connect();
  try {
    console.log('Adding missing columns to service_assignment...');
    
    await client.query(`ALTER TABLE "service_assignment" ADD COLUMN IF NOT EXISTS "started_at" timestamp;`);
    console.log('✓ started_at added');
    
    await client.query(`ALTER TABLE "service_assignment" ADD COLUMN IF NOT EXISTS "completed_at" timestamp;`);
    console.log('✓ completed_at added');
    
    await client.query(`ALTER TABLE "service_assignment" ADD COLUMN IF NOT EXISTS "scheduled_date" date;`);
    console.log('✓ scheduled_date added');
    
    await client.query(`ALTER TABLE "service_assignment" ADD COLUMN IF NOT EXISTS "scheduled_time" text;`);
    console.log('✓ scheduled_time added');
    
    await client.query(`ALTER TABLE "service_assignment" ADD COLUMN IF NOT EXISTS "notes" text;`);
    console.log('✓ notes added');
    
    await client.query(`ALTER TABLE "service_assignment" ADD COLUMN IF NOT EXISTS "priority" text NOT NULL DEFAULT 'NORMAL';`);
    console.log('✓ priority added');
    
    console.log('\nAdding missing column to service_request...');
    
    await client.query(`ALTER TABLE "service_request" ADD COLUMN IF NOT EXISTS "preferred_professional_id" uuid;`);
    console.log('✓ preferred_professional_id added');
    
    console.log('\nMigration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

addColumns();
