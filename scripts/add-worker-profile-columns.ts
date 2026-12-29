import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function addColumns() {
  const client = await pool.connect();
  try {
    console.log('Adding skills column to worker_profile...');
    await client.query(`ALTER TABLE "worker_profile" ADD COLUMN IF NOT EXISTS "skills" text;`);
    console.log('✓ skills column added');
    
    console.log('Adding next_available_date column to worker_profile...');
    await client.query(`ALTER TABLE "worker_profile" ADD COLUMN IF NOT EXISTS "next_available_date" timestamp;`);
    console.log('✓ next_available_date column added');
    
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
