-- Jalankan script SQL ini di SQL Editor Supabase Anda

-- Buat tabel "members"
CREATE TABLE IF NOT EXISTS members (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  phone text,
  address text,
  "joinedDate" timestamp with time zone DEFAULT now(),
  pin text DEFAULT '123456',
  avatar text
);

-- Buat tabel "transactions"
CREATE TABLE IF NOT EXISTS transactions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  "memberId" uuid REFERENCES members(id) ON DELETE CASCADE,
  type text NOT NULL,
  amount numeric NOT NULL,
  date timestamp with time zone DEFAULT now(),
  notes text
);

-- Buat tabel "settings"
CREATE TABLE IF NOT EXISTS settings (
  id integer PRIMARY KEY DEFAULT 1,
  "adminUsername" text NOT NULL DEFAULT 'admin',
  "adminPin" text NOT NULL DEFAULT 'admin123',
  "appLogo" text,
  "appName" text DEFAULT 'SI Tabungan'
);

-- Insert setting default
INSERT INTO settings (id, "adminUsername", "adminPin", "appLogo", "appName") 
VALUES (1, 'admin', 'admin123', '', 'SI Tabungan')
ON CONFLICT (id) DO NOTHING;

-- Opsional: Jika tabel sudah ada, jalankan baris di bawah secara manual untuk menambah kolom appName
-- ALTER TABLE settings ADD COLUMN IF NOT EXISTS "appName" text DEFAULT 'SI Tabungan';
