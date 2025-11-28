// تحويل raw match data من Riot إلى شكل مبسّط يناسب الـ frontend
function simplifyMatch(rawMatch) {
    // Riot match-v5: participants عادةً في rawMatch.info.participants
    const info = rawMatch.info || {};
    const participants = info.participants || [];

    const players = participants.map(p => {
        //  Riot match-v5
        const summonerName = p.summonerName || p.displayName || "unknown";
        const championName = p.championName || p.champion || "unknown";
        const gold = p.goldEarned ?? null; // goldEarned أو gold
        const kills = p.kills ?? 0;
        const deaths = p.deaths ?? 0;
        const assists = p.assists ?? 0;
        // CS: totalMinionsKilled + neutralMinionsKilled
        const cs = (p.totalMinionsKilled ?? 0) + (p.neutralMinionsKilled ?? 0);
        const damageDealtToChampions = p.totalDamageDealtToChampions ?? p.damageDealtToChampions ?? 0;
        const damageTaken = p.totalDamageTaken ?? p.damageTaken ?? 0;

        return {
            puuid: p.puuid || null,
            summonerName,
            championName,
            gold,
            kills,
            deaths,
            assists,
            cs,
            damageDealtToChampions,
            damageTaken
        };
    });

    return {
        metadata: rawMatch.metadata || {},
        players
    };
}

module.exports = { simplifyMatch };
