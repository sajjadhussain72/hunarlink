import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function checkServiceTables() {
  const client = await pool.connect();
  try {
    // Check service_assignment columns
    const assignmentResult = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'service_assignment' 
      AND table_schema = 'public'
      ORDER BY ordinal_position;
    `);
    
    console.log('service_assignment columns in database:');
    assignmentResult.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable}, default: ${row.column_default})`);
    });
    
    // Check service_request columns
    const requestResult = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'service_request' 
      AND table_schema = 'public'
      ORDER BY ordinal_position;
    `);
    
    console.log('\nservice_request columns in database:');
    requestResult.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable}, default: ${row.column_default})`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

checkServiceTables();
