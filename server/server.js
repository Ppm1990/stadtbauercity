'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const game = require('./game');

const PORT = process.env.PORT || 8080;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const state = game.createState();
const players = new Map(); // ws -> {id, name, color}
const COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#fd79a8'];
let nextPlayerId = 1;
let chatHistory = [];

function broadcast(msg, except) {
  const data = Buffer.from(JSON.stringify(msg));
  for (const [ws, p] of players) {
    if (ws !== except && ws._alive) sendFrame(ws, data);
  }
}

function sendTo(ws, msg) {
  if (ws._alive) sendFrame(ws, Buffer.from(JSON.stringify(msg)));
}

function sendFrame(ws, payload) {
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.from([0x81, len]);
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81; header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81; header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  ws.write(Buffer.concat([header, payload]));
}

function handleMessage(ws, text) {
  let msg;
  try { msg = JSON.parse(text); } catch { return; }
  const p = players.get(ws);
  if (!p) return;

  switch (msg.t) {
    case 'join': {
      p.name = String(msg.name || 'Spieler').trim().slice(0, 16) || 'Spieler';
      p.color = COLORS[(nextPlayerId - 1) % COLORS.length];
      sendTo(ws, { t: 'welcome', id: p.id, state: game.serialize(state), players: playerList(), chat: chatHistory });
      broadcast({ t: 'players', players: playerList() });
      broadcast({ t: 'chat', sys: true, text: p.name + ' ist der Stadt beigetreten' });
      break;
    }
    case 'build': {
      const res = game.build(state, msg.x | 0, msg.y | 0, String(msg.b));
      sendTo(ws, res.ok ? { t: 'ok' } : { t: 'error', reason: res.reason });
      if (res.ok) broadcast({ t: 'state', state: game.serialize(state) });
      break;
    }
    case 'bulldoze': {
      const res = game.bulldoze(state, msg.x | 0, msg.y | 0);
      if (res.ok) broadcast({ t: 'state', state: game.serialize(state) });
      break;
    }
    case 'renameDistrict': {
      game.renameDistrict(state, msg.d | 0, String(msg.name || ''));
      broadcast({ t: 'state', state: game.serialize(state) });
      break;
    }
    case 'chat': {
      const text2 = String(msg.text || '').trim().slice(0, 200);
      if (!text2) break;
      const c = { t: 'chat', name: p.name, color: p.color, text: text2 };
      chatHistory.push(c);
      if (chatHistory.length > 30) chatHistory.shift();
      broadcast(c);
      break;
    }
    case 'cursor': {
      p.x = msg.x; p.y = msg.y;
      broadcast({ t: 'cursor', id: p.id, name: p.name, color: p.color, x: msg.x, y: msg.y }, ws);
      break;
    }
  }
}

function playerList() {
  return [...players.values()].map((p) => ({ id: p.id, name: p.name, color: p.color }));
}

function handleUpgrade(req, socket) {
  const key = req.headers['sec-websocket-key'];
  if (!key) { socket.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    'Sec-WebSocket-Accept: ' + accept + '\r\n\r\n'
  );
  socket.setNoDelay(true);
  socket._alive = true;

  const id = nextPlayerId++;
  players.set(socket, { id, name: 'Spieler ' + id, color: COLORS[(id - 1) % COLORS.length] });

  let buffer = Buffer.alloc(0);
  socket.on('data', (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    while (true) {
      if (buffer.length < 2) return;
      const fin = (buffer[0] & 0x80) !== 0;
      const opcode = buffer[0] & 0x0f;
      const masked = (buffer[1] & 0x80) !== 0;
      let len = buffer[1] & 0x7f;
      let offset = 2;
      if (len === 126) {
        if (buffer.length < 4) return;
        len = buffer.readUInt16BE(2); offset = 4;
      } else if (len === 127) {
        if (buffer.length < 10) return;
        len = Number(buffer.readBigUInt64BE(2)); offset = 10;
      }
      const maskLen = masked ? 4 : 0;
      if (buffer.length < offset + maskLen + len) return;
      let payload = buffer.subarray(offset + maskLen, offset + maskLen + len);
      if (masked) {
        const mask = buffer.subarray(offset, offset + 4);
        const un = Buffer.alloc(len);
        for (let i = 0; i < len; i++) un[i] = payload[i] ^ mask[i % 4];
        payload = un;
      }
      buffer = buffer.subarray(offset + maskLen + len);

      if (opcode === 8) { socket.end(); return; }
      if (opcode === 9) { // ping -> pong
        const h = Buffer.from([0x8a, payload.length]);
        socket.write(Buffer.concat([h, payload]));
        continue;
      }
      if (opcode === 1 && fin) handleMessage(socket, payload.toString('utf8'));
    }
  });
  socket.on('close', () => {
    socket._alive = false;
    const p = players.get(socket);
    players.delete(socket);
    if (p) {
      broadcast({ t: 'players', players: playerList() });
      broadcast({ t: 'chat', sys: true, text: p.name + ' hat die Stadt verlassen' });
    }
  });
  socket.on('error', () => { socket._alive = false; players.delete(socket); });
}

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/defs.json') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ size: game.SIZE, buildings: game.BUILDINGS }));
    return;
  }
  let file = url === '/' ? '/index.html' : url;
  const filePath = path.normalize(path.join(PUBLIC_DIR, file));
  if (!filePath.startsWith(PUBLIC_DIR)) { res.writeHead(403); res.end(); return; }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
    res.end(data);
  });
});

server.on('upgrade', handleUpgrade);

setInterval(() => {
  const events = [];
  game.updateFires(state, Date.now(), events);
  game.simulateTick(state);
  broadcast({ t: 'state', state: game.serialize(state) });
  for (const e of events) broadcast({ t: 'event', ...e });
}, game.TICK_MS);

setInterval(() => {
  const events = [];
  game.updateFires(state, Date.now(), events);
  if (events.length) {
    broadcast({ t: 'state', state: game.serialize(state) });
    for (const e of events) broadcast({ t: 'event', ...e });
  }
}, 1000);

server.listen(PORT, () => {
  console.log('Stadtbauercity läuft auf http://localhost:' + PORT);
});
