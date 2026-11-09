const { supabase } = require('../config/supabase');

// Hanya pengguna yang sudah login yang boleh lanjut
async function cekLogin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ pesan: 'Silakan login terlebih dahulu.' });
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return res.status(401).json({ pesan: 'Sesi tidak valid atau sudah habis. Silakan login ulang.' });
  }

  req.user = data.user;
  next();
}

module.exports = cekLogin;