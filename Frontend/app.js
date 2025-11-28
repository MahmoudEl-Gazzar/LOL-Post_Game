// تأكد أن axios محمّل (CDN أو bundler)
const fetchBtn = document.getElementById('fetchBtn');
const playersList = document.getElementById('playersList');
const playerStats = document.getElementById('playerStats');
const playerTitle = document.getElementById('playerTitle');
const playerSub = document.getElementById('playerSub');
const champIcon = document.getElementById('champIcon');
const matchMeta = document.getElementById('matchMeta');
const regionSelect = document.getElementById('region');

regionSelect.addEventListener('change', () => {
    regionSelect.classList.add('active');
});

//const rawArea = document.getElementById('rawArea');

fetchBtn.addEventListener('click', async () => {
    const matchId = document.getElementById('matchId').value.trim();
    const region = document.getElementById('region').value;
    if (!matchId) return alert('من فضلك اكتب Match ID');

    playersList.innerHTML = '<div class="muted">جارٍ التحميل...</div>';
    playerStats.innerHTML = '';
    playerTitle.textContent = 'جارٍ جلب المعلومات...';
    matchMeta.textContent = '';

    try {
        // Axios GET مع params (region يمرر كـ query param)
        const resp = await axios.get(`http://localhost:3000/api/match/${encodeURIComponent(matchId)}`, {
            params: { region }
        });

        // axios يضع البيانات في resp.data
        const body = resp.data;

        if (resp.status !== 200 || !body.ok) {
            playersList.innerHTML = `<div class="muted" style="color:#f88">خطأ: ${body.message || body.error || 'فشل في جلب المباراة'}</div>`;
            playerTitle.textContent = 'خطأ';
            // rawArea.textContent = JSON.stringify(body, null, 2);
            return;
        }

        const players = (body.simplified && body.simplified.players) || [];
        matchMeta.textContent = `match id: ${matchId} • players: ${players.length}`;
        //  rawArea.textContent = JSON.stringify(body.raw ? { metadata: body.raw.metadata, info: { gameDuration: body.raw.info?.gameDuration } } : body, null, 2);

        // populate list
        playersList.innerHTML = '';
        players.forEach((p, idx) => {
            const el = document.createElement('div');
            el.className = 'player-card';
            el.dataset.index = idx;
            el.innerHTML = `
        <div class="player-left">${p.championName ? p.championName.charAt(0) : '—'}</div>
        <div class="player-info">
          <div class="name">${p.summonerName}</div>
          <div class="meta">K/D/A: ${p.kills}/${p.deaths}/${p.assists} • CS: ${p.cs}</div>
        </div>
      `;
            el.addEventListener('click', () => selectPlayer(players, idx, el));
            playersList.appendChild(el);
        });

        if (players.length === 0) playersList.innerHTML = `<div class="muted">لا توجد بيانات لاعبين</div>`;
        // auto-select first
        if (players[0]) selectPlayer(players, 0, playersList.children[0]);

    } catch (err) {
        // axios error handling
        let msg = err.message;
        if (err.response) {
            // استجابة من السيرفر
            const data = err.response.data;
            msg = data?.message || data?.status?.message || JSON.stringify(data) || err.response.statusText;
        }
        playersList.innerHTML = `<div class="muted" style="color:#f88">خطأ في الاتصال: ${msg}</div>`;
        playerTitle.textContent = 'خطأ في الاتصال';
        // rawArea.textContent = (err.response && JSON.stringify(err.response.data, null, 2)) || err.stack || err.message;
    }
});

function selectPlayer(players, idx, clickedEl) {
    // visual selection
    document.querySelectorAll('.player-card').forEach(el => el.classList.remove('selected'));
    if (clickedEl) clickedEl.classList.add('selected');

    const p = players[idx];
    playerTitle.textContent = `${p.summonerName} — ${p.championName}`;
    playerSub.textContent = `K/D/A: ${p.kills}/${p.deaths}/${p.assists} • CS: ${p.cs} • Gold: ${p.gold ?? 'N/A'}`;
    champIcon.textContent = p.championName ? p.championName.charAt(0) : '—';

    // stats grid
    playerStats.innerHTML = `
    <div class="stat-card"><div class="label">Kills</div><div class="value">${p.kills}</div></div>
    <div class="stat-card"><div class="label">Deaths</div><div class="value">${p.deaths}</div></div>
    <div class="stat-card"><div class="label">Assists</div><div class="value">${p.assists}</div></div>
    <div class="stat-card"><div class="label">CS</div><div class="value">${p.cs}</div></div>
    <div class="stat-card"><div class="label">Gold</div><div class="value">${p.gold ?? 'N/A'}</div></div>
    <div class="stat-card"><div class="label">Damage to Champions</div><div class="value">${p.damageDealtToChampions}</div></div>
    <div class="stat-card"><div class="label">Damage Taken</div><div class="value">${p.damageTaken}</div></div>
  `;

}
