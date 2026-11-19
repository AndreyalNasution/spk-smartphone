const express = require('express');
const { supabaseAuth } = require('../config/supabase');
const cekLogin = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ pesan: 'Email dan password wajib diisi.' });
  }

  const { data, error } = await supabaseAuth.auth.signInWithPassword({ email, password });
  if (error) {
    return res.status(401).json({ pesan: 'Email atau password salah.' });
  }

  res.json({ token: data.session.access_token, email: data.user.email });
});

// GET /api/auth/me
router.get('/me', cekLogin, (req, res) => {
  res.json({ email: req.user.email });
});

module.exports = router;