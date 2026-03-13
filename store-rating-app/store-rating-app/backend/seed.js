// Run this after the backend starts to create the first admin user
// Usage: node seed.js

const bcrypt = require('bcrypt');
const { Client } = require('pg');

async function seed() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || 'postgres',
    database: process.env.DB_NAME || 'store_rating',
  });

  await client.connect();

  // Wait for TypeORM to create tables
  await new Promise(r => setTimeout(r, 3000));

  const adminPassword = 'Admin@12345';
  const hash = await bcrypt.hash(adminPassword, 10);

  try {
    await client.query(`
      INSERT INTO users (name, email, password, address, role, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      ON CONFLICT (email) DO NOTHING
    `, [
      'System Administrator Account',
      'admin@storerating.com',
      hash,
      'Platform Headquarters, Main Street, City 12345',
      'admin'
    ]);
    console.log('✅ Admin user created!');
    console.log('📧 Email: admin@storerating.com');
    console.log('🔑 Password: Admin@12345');
  } catch (err) {
    console.error('❌ Error seeding:', err.message);
  } finally {
    await client.end();
  }
}

seed();
