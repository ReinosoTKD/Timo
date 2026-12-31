(() => {
  const { createClient } = window.supabase;
  window.supabaseClient = createClient(window.APP_CONFIG.SUPABASE_URL, window.APP_CONFIG.SUPABASE_PUBLISHABLE_KEY);
  window.authMode = 'login';

  window.setAuthMode = (mode) => {
    window.authMode = mode;
    document.querySelectorAll('[data-auth-mode]').forEach(button => button.classList.toggle('active', button.dataset.authMode === mode));
    document.getElementById('auth-submit').innerHTML = mode === 'login' ? 'Entrar <span>→</span>' : 'Crear cuenta <span>→</span>';
    document.getElementById('password').autocomplete = mode === 'login' ? 'current-password' : 'new-password';
    document.getElementById('auth-feedback').textContent = '';
  };

  document.querySelectorAll('[data-auth-mode]').forEach(button => button.addEventListener('click', () => window.setAuthMode(button.dataset.authMode)));
  document.getElementById('auth-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const submit = document.getElementById('auth-submit');
    const feedback = document.getElementById('auth-feedback');
    submit.disabled = true; submit.textContent = 'Un momento…'; feedback.textContent = '';
    try {
      const result = window.authMode === 'login'
        ? await window.supabaseClient.auth.signInWithPassword({ email, password })
        : await window.supabaseClient.auth.signUp({ email, password });
      if (result.error) throw result.error;
      if (window.authMode === 'signup' && !result.data.session) {
        feedback.textContent = 'Cuenta creada. Revisa tu correo para confirmar el registro y después inicia sesión.';
      } else if (result.data.session) {
        await window.onAuthenticated(result.data.session);
      }
    } catch (error) {
      feedback.textContent = window.friendlyAuthError(error.message);
    } finally {
      submit.disabled = false;
      submit.innerHTML = window.authMode === 'login' ? 'Entrar <span>→</span>' : 'Crear cuenta <span>→</span>';
    }
  });

  window.friendlyAuthError = (message = '') => {
    if (/Invalid login credentials/i.test(message)) return 'Correo o contraseña incorrectos.';
    if (/Email not confirmed/i.test(message)) return 'Confirma tu correo electrónico antes de iniciar sesión.';
    if (/User already registered/i.test(message)) return 'Este correo ya tiene una cuenta. Inicia sesión.';
    if (/Password should be at least/i.test(message)) return 'La contraseña debe tener al menos 6 caracteres.';
    return message || 'No se pudo completar la operación. Inténtalo de nuevo.';
  };
})();