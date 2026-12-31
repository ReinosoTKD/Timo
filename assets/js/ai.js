(() => {
  window.currentProvider = 'google';
  window.askAIHub = async (message) => {
    const { data, error } = await window.supabaseClient.auth.getSession();
    if (error) throw error;
    const token = data.session?.access_token;
    if (!token) throw new Error('Tu sesión ha caducado. Vuelve a iniciar sesión.');

    const response = await fetch(window.APP_CONFIG.AI_HUB_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ message, provider: window.currentProvider }),
      signal: AbortSignal.timeout(50000)
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.success) throw new Error(payload.error || `AI HUB respondió con error (${response.status}).`);
    return payload;
  };
})();