(() => {
  const authScreen = document.getElementById('auth-screen');
  const appScreen = document.getElementById('app-screen');
  let toastTimer;
  window.showToast = (message, isError = false) => {
    const toast = document.getElementById('toast'); toast.textContent = message;
    toast.classList.toggle('error', isError); toast.classList.add('visible');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('visible'), 4200);
  };

  window.onAuthenticated = async (session) => {
    authScreen.classList.add('hidden'); appScreen.classList.remove('hidden');
    const email = session.user.email || 'Usuario';
    document.getElementById('user-email').textContent = email;
    document.getElementById('user-avatar').textContent = email.slice(0, 1).toUpperCase();
    document.getElementById('provider-status').textContent = `AI HUB · ${window.currentProvider === 'google' ? 'Gemini' : 'Groq'}`;
  };

  window.supabaseClient.auth.getSession().then(({ data }) => {
    if (data.session) window.onAuthenticated(data.session);
  });
  window.supabaseClient.auth.onAuthStateChange((_event, session) => {
    if (session) window.onAuthenticated(session);
    else { appScreen.classList.add('hidden'); authScreen.classList.remove('hidden'); }
  });
  document.getElementById('sign-out').addEventListener('click', async () => {
    const { error } = await window.supabaseClient.auth.signOut();
    if (error) window.showToast(error.message, true);
  });

  const modelToggle = document.getElementById('model-toggle');
  const modelMenu = document.getElementById('model-menu');
  modelToggle.addEventListener('click', () => modelMenu.classList.toggle('hidden'));
  modelMenu.querySelectorAll('[data-provider]').forEach(button => button.addEventListener('click', () => {
    window.currentProvider = button.dataset.provider;
    modelToggle.innerHTML = `${button.textContent} <span>⌄</span>`;
    modelMenu.classList.add('hidden');
    document.getElementById('provider-status').textContent = `AI HUB · ${button.textContent}`;
    window.showToast(`Proveedor cambiado a ${button.textContent}.`);
  }));
  document.addEventListener('click', event => { if (!event.target.closest('.header-actions')) modelMenu.classList.add('hidden'); });
  ['discover-button', 'relationships-button'].forEach(id => document.getElementById(id).addEventListener('click', () => window.showToast('Esta sección llegará en una próxima fase.')));
})();