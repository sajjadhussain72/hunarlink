import { db } from '../lib/db';
import { sql } from 'drizzle-orm';

async function checkDatabaseTables() {
  try {
    // Get all tables in the database
    const tables = await db.execute(sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);
    
    console.log('=== EXISTING TABLES IN NEON DATABASE ===');
    const existingTables = tables.rows.map((row: any) => row.table_name);
    existingTables.forEach((table: string) => console.log(`  - ${table}`));
    
    console.log('\n=== TABLES FROM DRIZZLE SCHEMA ===');
    const schemaTables = [
      'account',
      'admin_password_reset',
      'area',
      'booking',
      'city_town',
      'conversation',
      'customer_password_reset',
      'district',
      'favorite_worker',
      'job_request',
      'message',
      'notification',
      'professional_certification',
      'professional_portfolio',
      'professional_portfolio_image',
      'profile_update_request',
      'quote',
      'report',
      'review',
      'service_category',
      'session',
      'user',
      'verification',
      'worker_profile',
      'worker_service',
      'worker_service_area',
    ];
    schemaTables.forEach((table) => console.log(`  - ${table}`));
    
    console.log('\n=== MISSING TABLES (in schema but not in DB) ===');
    const missingTables = schemaTables.filter((t) => !existingTables.includes(t));
    if (missingTables.length === 0) {
      console.log('  None - all schema tables exist in database');
    } else {
      missingTables.forEach((table) => console.log(`  - ${table}`));
    }
    
    console.log('\n=== EXTRA TABLES (in DB but not in schema) ===');
    const extraTables = existingTables.filter((t: string) => !schemaTables.includes(t));
    if (extraTables.length === 0) {
      console.log('  None - all DB tables are in schema');
    } else {
      extraTables.forEach((table) => console.log(`  - ${table}`));
    }
    
    console.log('\n=== CRITICAL TABLES FOR LOGIN/PASSWORD RESET ===');
    const criticalTables = ['user', 'session', 'account', 'customer_password_reset', 'admin_password_reset', 'verification'];
    criticalTables.forEach((table) => {
      const exists = existingTables.includes(table);
      console.log(`  ${table}: ${exists ? '✓ EXISTS' : '✗ MISSING'}`);
    });
    
    console.log('\n=== CRITICAL TABLES FOR PROFESSIONAL PROFILE ===');
    const profileTables = ['worker_profile', 'profile_update_request', 'professional_portfolio', 'professional_portfolio_image', 'professional_certification'];
    profileTables.forEach((table) => {
      const exists = existingTables.includes(table);
      console.log(`  ${table}: ${exists ? '✓ EXISTS' : '✗ MISSING'}`);
    });
    
  } catch (error) {
    console.error('Error checking database:', error);
  }
}

checkDatabaseTables();
