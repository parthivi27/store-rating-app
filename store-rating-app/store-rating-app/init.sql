-- This file seeds an initial admin user on first startup.
-- The password below is: Admin@12345 (hashed with bcrypt)
-- You can change it after logging in.

-- Note: TypeORM with synchronize:true will create tables automatically.
-- This just seeds the initial admin account.

-- Wait a moment for tables to be created by TypeORM, then run:
-- INSERT INTO users (name, email, password, address, role)
-- VALUES (
--   'System Administrator Account',
--   'admin@storerating.com',
--   '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- Admin@12345
--   'Platform Headquarters Address Here',
--   'admin'
-- ) ON CONFLICT (email) DO NOTHING;

-- The application uses TypeORM synchronize mode, so tables are created automatically.
-- To seed the admin, run the seed script: npm run seed (from backend directory)
SELECT 1; -- placeholder
