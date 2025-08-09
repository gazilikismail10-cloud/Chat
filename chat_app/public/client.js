// client.js
const socket = io();

// DOM
const messagesEl = document.getElementById('messages');
const msgInput = document.getElementById('msgInput');
const sendBtn = document.getElementById('sendBtn');
const nickInput = document.getElementById('nick');
const setNickBtn = document.getElementById('setNickBtn');

function addMessage(msg, me=false) {
  const li = document.createElement('li');
  li.className = me ? 'me' : '';
  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = `${msg.nick} • ${new Date(msg.ts).toLocaleTimeString()}`;
  const text = document.createElement('div');
  text.textContent = msg.text;
  li.appendChild(meta);
  li.appendChild(text);
  messagesEl.appendChild(li);
  messagesEl.parentElement.scrollTop = messagesEl.parentElement.scrollHeight;
}

// Gönder
sendBtn.addEventListener('click', () => {
  const t = msgInput.value.trim();
  if (!t) return;
  socket.emit('message', t);
  msgInput.value = '';
});

// Enter ile gönder
msgInput.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') sendBtn.click();
});

// Takma ad ayarla
setNickBtn.addEventListener('click', () => {
  const nick = nickInput.value.trim();
  socket.emit('set-nick', nick);
  nickInput.blur();
});

// Sunucudan gelen mesaj
socket.on('message', (msg) => {
  const myNick = nickInput.value.trim() || 'Anonim';
  addMessage(msg, msg.nick === myNick);
});

// İlk yüklenen geçmiş
socket.on('history', (arr) => {
  messagesEl.innerHTML = '';
  arr.forEach(m => addMessage(m));
});
