document.addEventListener('DOMContentLoaded', () => {
  const registerForm = document.getElementById('register-form');
  const alertMsg = document.getElementById('alert-message');

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (password !== confirmPassword) {
      showAlert('Password dan konfirmasi password tidak cocok!', 'danger');
      return;
    }

    try {
      showAlert('Sedang memproses...', 'info');
      await registerUser(email, password);
      
      showAlert('Registrasi berhasil! Mengalihkan ke halaman login...', 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 2000);
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  });

  function showAlert(message, type) {
    alertMsg.textContent = message;
    alertMsg.className = `alert-message alert-${type}`;
    alertMsg.style.display = 'block';
  }
});