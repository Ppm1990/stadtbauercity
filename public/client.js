'use strict';

(function () {
  let DEFS = null;
  let SIZE = 24;
  let ws = null;
  let myId = null;
  let selectedTool = 'house';
  let state = null;
  const tileEls = [];
  const tileCache = [];
  const cursors = new Map();

  const board = document.getElementById('board');
  const boardWrap = document.getElementById('board-wrap');
  const toolbar = document.getElementById('toolbar');
  const toast = document.getElementById('toast');

  function districtOf(x, y) { return (x >= SIZE / 2 ? 1 : 0) + (y >= SIZE / 2 ? 2 : 0); }

  function showToast(msg, info) {
    toast.textContent = msg;
    toast.className = info ? 'info' : '';
    toast.style.display = 'block';
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { toast.style.display = 'none'; }, 2500);
  }

  function buildBoard() {
    board.innerHTML = '';
    tileEls.length = 0;
    tileCache.length = 0;
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const t = document.createElement('div');
        t.className = 'tile d' + districtOf(x, y);
        t.dataset.x = x;
        t.dataset.y = y;
        t.addEventListener('pointerdown', onTilePointer);
        board.appendChild(t);
        tileEls.push(t);
        tileCache.push(null);
      }
    }
    // Stadtteil-Namensschilder
    const half = SIZE / 2;
    const spots = [
      { d: 0, x: 1, y: 1 }, { d: 1, x: half + 1, y: 1 },
      { d: 2, x: 1, y: half + 1 }, { d: 3, x: half + 1, y: half + 1 },
    ];
    for (const s of spots) {
      const label = document.createElement('div');
      label.className = 'district-label';
      label.dataset.d = s.d;
      label.style.left = 'calc(' + (s.x / SIZE * 100) + '% + 4px)';
      label.style.top = 'calc(' + (s.y / SIZE * 100) + '% + 4px)';
      label.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        const name = prompt('Name für diesen Stadtteil:', state && state.districts[s.d] ? state.districts[s.d].name : '');
        if (name && ws) ws.send(JSON.stringify({ t: 'renameDistrict', d: s.d, name }));
      });
      board.appendChild(label);
    }
  }

  function buildToolbar() {
    toolbar.innerHTML = '';
    const cats = [
      ['wohnen', '🏠 Wohnen'], ['versorgung', '⚡ Versorgung'], ['infra', '🛣️ Infrastruktur'],
      ['oeffentlich', '🏛️ Öffentlich'], ['gewerbe', '🏪 Gewerbe'], ['spezial', '⭐ Spezial'],
    ];
    for (const [cat, label] of cats) {
      const h = document.createElement('div');
      h.className = 'tool-cat';
      h.textContent = label;
      toolbar.appendChild(h);
      for (const [key, b] of Object.entries(DEFS.buildings)) {
        if (b.cat !== cat) continue;
        const btn = document.createElement('button');
        btn.className = 'tool' + (key === selectedTool ? ' selected' : '');
        btn.dataset.tool = key;
        btn.innerHTML = '<div class="icon">' + (SPRITES[key] || '') + '</div>' +
          '<div class="info"><div class="tname">' + b.name + '</div>' +
          '<div class="tcost">' + b.cost + ' €</div>' +
          '<div class="tdesc">' + (b.desc || '') + '</div></div>';
        btn.addEventListener('click', () => {
          selectedTool = key;
          toolbar.querySelectorAll('.tool').forEach((el) => el.classList.toggle('selected', el.dataset.tool === key));
        });
        toolbar.appendChild(btn);
      }
    }
    const bull = document.createElement('button');
    bull.className = 'tool' + (selectedTool === 'bulldoze' ? ' selected' : '');
    bull.dataset.tool = 'bulldoze';
    bull.innerHTML = '<div class="icon"><svg viewBox="0 0 64 64"><rect x="8" y="36" width="48" height="14" rx="3" fill="#c0392b"/><rect x="14" y="24" width="8" height="14" fill="#95a5a6" transform="skewX(-12)"/><rect x="26" y="18" width="8" height="20" fill="#7f8c8d" transform="skewX(-12)"/><circle cx="18" cy="52" r="5" fill="#2c3e50"/><circle cx="46" cy="52" r="5" fill="#2c3e50"/><rect x="12" y="30" width="40" height="4" fill="#e74c3c"/></svg></div>' +
      '<div class="info"><div class="tname">Abreißen</div><div class="tcost">umsonst</div><div class="tdesc">Gebäude entfernen</div></div>';
    bull.addEventListener('click', () => {
      selectedTool = 'bulldoze';
      toolbar.querySelectorAll('.tool').forEach((el) => el.classList.toggle('selected', el.dataset.tool === 'bulldoze'));
    });
    toolbar.appendChild(bull);
  }

  function onTilePointer(e) {
    const t = e.currentTarget;
    const x = +t.dataset.x, y = +t.dataset.y;
    if (!ws || ws.readyState !== 1) return;
    if (selectedTool === 'bulldoze') ws.send(JSON.stringify({ t: 'bulldoze', x, y }));
    else ws.send(JSON.stringify({ t: 'build', x, y, b: selectedTool }));
  }

  function renderState(s) {
    state = s;
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        const b = s.grid[i];
        let html = b ? SPRITES[b] : '';
        if (tileCache[i] !== html) {
          tileEls[i].innerHTML = html;
          tileCache[i] = html;
        }
      }
    }
    // Brände
    board.querySelectorAll('.fire-overlay').forEach((el) => el.remove());
    for (const f of s.fires) {
      const t = tileEls[f.y * SIZE + f.x];
      const d = document.createElement('div');
      d.className = 'fire-overlay';
      d.innerHTML = flameSvg();
      t.appendChild(d);
    }
    // Stadtteil-Schilder
    board.querySelectorAll('.district-label').forEach((el) => {
      el.textContent = s.districts[+el.dataset.d].name;
    });
    // Topbar
    document.getElementById('stat-money').textContent = Math.round(s.money).toLocaleString('de-DE') + ' €';
    const inc = document.getElementById('stat-income');
    inc.textContent = (s.incomePerTick >= 0 ? '+' : '') + s.incomePerTick + ' €/Runde';
    inc.className = 'stat ' + (s.incomePerTick >= 0 ? 'plus' : 'minus');
    document.getElementById('stat-residents').textContent = s.residents + ' Einwohner';
    document.getElementById('stat-tick').textContent = 'Runde ' + s.tick;
    document.getElementById('stat-happy').innerHTML = happyFace(s.happiness);
    document.getElementById('stat-happy').title = 'Zufriedenheit: ' + s.happiness + '%';
  }

  function renderPlayers(players) {
    const el = document.getElementById('players');
    el.innerHTML = '';
    for (const p of players) {
      const c = document.createElement('span');
      c.className = 'player-chip';
      c.style.background = p.color;
      c.textContent = p.name + (p.id === myId ? ' (du)' : '');
      el.appendChild(c);
    }
  }

  function addChat(m) {
    const log = document.getElementById('chat-log');
    const d = document.createElement('div');
    d.className = 'msg' + (m.sys ? ' sys' : '');
    if (m.sys) d.textContent = m.text;
    else {
      const n = document.createElement('span');
      n.className = 'cname';
      n.style.color = m.color;
      n.textContent = m.name + ': ';
      d.appendChild(n);
      d.appendChild(document.createTextNode(m.text));
    }
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
  }

  function setCursor(c) {
    let el = cursors.get(c.id);
    if (!el) {
      el = document.createElement('div');
      el.className = 'cursor';
      el.style.color = c.color;
      document.getElementById('cursors').appendChild(el);
      cursors.set(c.id, el);
      el._last = 0;
    }
    el.style.left = 'calc(' + (c.x / SIZE * 100) + '% )';
    el.style.top = 'calc(' + (c.y / SIZE * 100) + '% )';
    el.textContent = c.name;
    el._last = Date.now();
  }

  setInterval(() => {
    const now = Date.now();
    for (const [id, el] of cursors) {
      if (now - el._last > 4000) { el.remove(); cursors.delete(id); }
    }
  }, 1000);

  function connect(name) {
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    ws = new WebSocket(proto + '://' + location.host);
    ws.onopen = () => ws.send(JSON.stringify({ t: 'join', name }));
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      switch (m.t) {
        case 'welcome':
          myId = m.id;
          renderState(m.state);
          renderPlayers(m.players);
          m.chat.forEach(addChat);
          document.getElementById('join-overlay').style.display = 'none';
          break;
        case 'state': renderState(m.state); break;
        case 'players': renderPlayers(m.players); break;
        case 'chat': addChat(m); break;
        case 'cursor': setCursor(m); break;
        case 'event':
          if (m.kind === 'fire') showToast('🔥 Ein Haus brennt! (' + m.x + ', ' + m.y + ')');
          else if (m.kind === 'extinguished') showToast('🚒 Die Feuerwehr hat das Feuer gelöscht!', true);
          else if (m.kind === 'burned') showToast('💥 Ein Haus ist abgebrannt! (-50 €)');
          break;
        case 'error': showToast(m.reason); break;
      }
    };
    ws.onclose = () => {
      showToast('Verbindung verloren — lade neu…');
      setTimeout(() => location.reload(), 2000);
    };
  }

  // Cursor-Position an andere senden (gedrosselt)
  let lastCursorSent = 0;
  boardWrap.addEventListener('pointermove', (e) => {
    if (!ws || ws.readyState !== 1) return;
    const rect = board.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / rect.width * SIZE);
    const y = Math.floor((e.clientY - rect.top) / rect.height * SIZE);
    const now = Date.now();
    if (now - lastCursorSent > 120 && x >= 0 && y >= 0 && x < SIZE && y < SIZE) {
      lastCursorSent = now;
      ws.send(JSON.stringify({ t: 'cursor', x, y }));
    }
  });

  function sendChat() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (text && ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'chat', text }));
    input.value = '';
  }
  document.getElementById('chat-send').addEventListener('click', sendChat);
  document.getElementById('chat-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendChat(); });

  document.getElementById('join-btn').addEventListener('click', () => {
    const name = document.getElementById('name-input').value.trim() || 'Spieler';
    localStorage.setItem('stadtbauercity-name', name);
    connect(name);
  });
  document.getElementById('name-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('join-btn').click();
  });
  document.getElementById('name-input').value = localStorage.getItem('stadtbauercity-name') || '';

  fetch('defs.json').then((r) => r.json()).then((d) => {
    DEFS = d;
    SIZE = d.size;
    buildBoard();
    buildToolbar();
  });
})();
