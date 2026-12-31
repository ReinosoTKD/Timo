(() => {
  const messages = document.getElementById('messages');
  const input = document.getElementById('message-input');
  const form = document.getElementById('message-form');
  const send = document.getElementById('send-button');
  let busy = false;

  const addMessage = (text, kind, meta = '') => {
    const row = document.createElement('article'); row.className = `message-row ${kind}`;
    if (kind === 'incoming') {
      const avatar = document.createElement('div'); avatar.className = 'avatar avatar-luna message-avatar'; avatar.textContent = 'L'; row.append(avatar);
    }
    const content = document.createElement('div'); content.className = 'message-content';
    const bubble = document.createElement('div'); bubble.className = 'message-bubble'; bubble.textContent = text;
    const time = document.createElement('span'); time.className = 'message-time';
    time.textContent = meta || (kind === 'outgoing' ? 'Tú · ahora' : 'Luna · ahora');
    content.append(bubble, time); row.append(content); messages.append(row); messages.scrollTop = messages.scrollHeight;
    return row;
  };

  const setBusy = (value) => {
    busy = value; send.disabled = value; input.disabled = value;
    send.textContent = value ? '…' : '➤';
    document.getElementById('provider-status').textContent = value ? 'Luna está escribiendo…' : `AI HUB · ${window.currentProvider === 'google' ? 'Gemini' : 'Groq'}`;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || busy) return;
    input.value = ''; input.style.height = 'auto'; addMessage(message, 'outgoing'); setBusy(true);
    const pending = addMessage('Estoy pensando…', 'incoming', 'Luna · escribiendo');
    pending.querySelector('.message-bubble').classList.add('typing-bubble');
    try {
      const result = await window.askAIHub(message);
      pending.querySelector('.message-bubble').textContent = result.response;
      pending.querySelector('.message-bubble').classList.remove('typing-bubble');
      pending.querySelector('.message-time').textContent = `Luna · ${result.model || 'AI HUB'}`;
    } catch (error) {
      pending.remove(); addMessage(`No pude responder: ${error.message}`, 'system');
      window.showToast(error.message, true);
    } finally { setBusy(false); input.focus(); }
  });

  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); form.requestSubmit(); }
  });
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 140)}px`; });
  document.getElementById('new-chat').addEventListener('click', () => {
    messages.innerHTML = '<div class="day-divider"><span>Nueva conversación</span></div>';
    addMessage('¡Hola de nuevo! 😊 ¿De qué te gustaría conversar?', 'incoming'); input.focus();
  });
})();