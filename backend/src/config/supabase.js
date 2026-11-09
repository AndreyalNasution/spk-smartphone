const { createClient } = require('@supabase/supabase-js');

// Client untuk login pengguna (pakai publishable key)
const supabaseAuth = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// Client untuk akses data dari backend (pakai secret key, hanya di server)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { auth: { persistSession: false } }
);

module.exports = { supabase, supabaseAuth };