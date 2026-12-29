import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function checkTables() {
  const client = await pool.connect();
  try {
    const result = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `);
    
    const tables = result.rows.map(row => row.table_name);
    console.log('Tables in database:');
    tables.forEach(table => console.log(`  - ${table}`));
    
    const tablesToCheck = [
      'service_assignment',
      'service_request', 
      'service_status_history',
      'managed_conversation',
      'managed_message',
      'worker_profile'
    ];
    
    console.log('\nChecking specific tables:');
    tablesToCheck.forEach(table => {
      console.log(`  ${table}: ${tables.includes(table) ? 'EXISTS' : 'MISSING'}`);
    });
    
    // Check worker_profile columns
    const workerProfileResult = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'worker_profile' 
      AND table_schema = 'public'
      ORDER BY ordinal_position;
    `);
    
    console.log('\nworker_profile columns:');
    workerProfileResult.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type}`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

checkTables();
