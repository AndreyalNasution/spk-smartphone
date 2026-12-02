// Pintu masuk API saat hosting di Vercel.
// Semua request /api/... diarahkan ke sini, lalu ditangani aplikasi Express yang sama.
module.exports = require('../backend/app');