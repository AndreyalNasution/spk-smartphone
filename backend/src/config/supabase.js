const { createClient } = require('@supabase/supabase-js');

const opsi = { auth: { persistSession: false, autoRefreshToken: false } };

// Client untuk login pengguna (pakai publishable key)
const supabaseAuth = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY,
  opsi
);

// Client untuk akses data dari backend (pakai secret key, hanya di server)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  opsi
);

module.exports = { supabase, supabaseAuth };