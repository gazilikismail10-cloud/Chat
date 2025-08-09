
// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Statik dosyalar
app.use(express.static('public'));

// Basit in-memory mesaj geçmişi (son 50)
let messages = [];

io.on('connection', (socket) => {
  console.log('Yeni bağlantı:', socket.id);

  // Yeni bağlanan istemciye mevcut mesaj geçmişini gönder
  socket.emit('history', messages);

  // kullanıcı adı atama (isteğe bağlı)
  socket.on('set-nick', (nick) => {
    socket.data.nick = nick || 'Anonim';
  });

  // Mesaj geldiğinde
  socket.on('message', (text) => {
    const nick = socket.data.nick || 'Anonim';
    const msg = {
      id: Date.now() + '-' + Math.random().toString(36).slice(2,8),
      nick,
      text: text || '',
      ts: new Date().toISOString()
    };

    // Kaydet (son 50)
    messages.push(msg);
    if (messages.length > 50) messages.shift();

    // Tüm istemcilere yayınla
    io.emit('message', msg);
  });

  socket.on('disconnect', () => {
    console.log('Ayrıldı:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Sunucu çalışıyor: http://localhost:${PORT}`));
