require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const { simplifyMatch } = require('./lib/parser');

const app = express();
app.use(cors());
app.use(express.json());

const RIOT_API_KEY = process.env.RIOT_API_KEY;
const PORT = process.env.PORT || 3000;

if (!RIOT_API_KEY) {
    console.warn('Warning: RIOT_API_KEY not set. Set it in .env file.');
}

app.get('/api/match/:matchId', async (req, res) => {
    const { matchId } = req.params;
    // region routing (americas, europe, asia, etc.) - required by Riot for match-v5
    const region = req.query.region || 'europe';

    if (!RIOT_API_KEY) {
        return res.status(500).json({ error: 'Server not configured with RIOT_API_KEY' });
    }

    try {
        const url = `https://${region}.api.riotgames.com/lol/match/v5/matches/${matchId}?api_key=${RIOT_API_KEY}`;
        const resp = await axios.get(url, {
            timeout: 10000
        });

        const rawMatch = resp.data;
        const simplified = simplifyMatch(rawMatch);

        return res.json({ ok: true, simplified });
    } catch (err) {
        console.error(err?.response?.data || err.message);
        const status = err.response?.status || 500;
        return res.status(status).json({
            ok: false,
            status,
            message: err.response?.data?.status?.message || err.message || 'Error fetching match'
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});
