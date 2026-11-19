const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Endpoint Login (yang sudah ada)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    res.json({ token: data.session.access_token, user: data.user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Endpoint Register (Tambahkan ini)
router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) throw error;

    res.status(201).json({
      message: 'Registrasi berhasil! Silakan login.',
      user: data.user,
      session: data.session
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;