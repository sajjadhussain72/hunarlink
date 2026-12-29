import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function checkWorkerProfileColumns() {
  const client = await pool.connect();
  try {
    const result = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'worker_profile' 
      AND table_schema = 'public'
      ORDER BY ordinal_position;
    `);
    
    console.log('worker_profile columns:');
    result.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable}, default: ${row.column_default})`);
    });
    
    const hasSkills = result.rows.some(row => row.column_name === 'skills');
    const hasNextAvailableDate = result.rows.some(row => row.column_name === 'next_available_date');
    
    console.log('\nColumn status:');
    console.log(`  skills: ${hasSkills ? 'EXISTS' : 'MISSING'}`);
    console.log(`  next_available_date: ${hasNextAvailableDate ? 'EXISTS' : 'MISSING'}`);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

checkWorkerProfileColumns();
