import axios from 'axios';

// Types
import { ActionPayload } from '@/types/action/action.js';
import { ClashRoyalePayload, ClashRoyaleResult, ClashRoyaleObject, ClashRoyalePlayer } from '@/types/services/supercell/clashroyale.js';

const seenCache = new Map<number, string>();

export async function clashroyaleGameFinished(payload: ActionPayload<ClashRoyalePayload>): Promise<ClashRoyaleResult | null> {
    const { tag } = payload.payload;

    if (!tag) {
        console.error('Missing playerTag in payload');
        return null;
    }

    const token = process.env.CLASH_ROYALE_TOKEN!;

    if (!token) {
        console.error('Missing CLASH_ROYALE_TOKEN in environment variables');
        return null;
    }

    try {
        const res = await axios.get(`https://api.clashroyale.com/v1/players/%23${encodeURIComponent(tag)}/battlelog`, {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json'
            }
        });

        const battles: Array<ClashRoyaleObject> = res.data ?? [];

        if (battles.length === 0) {
            return null;
        }

        const latestBattle: ClashRoyaleObject = battles[0];
        const lastBattleId = seenCache.get(payload.area_id) || null;

        if (!lastBattleId) {
            seenCache.set(payload.area_id, latestBattle.battleTime);
            return null;
        }

        if (lastBattleId === latestBattle.battleTime) {
            return null;
        }

        // Add in cache the match
        seenCache.set(payload.area_id, latestBattle.battleTime);

        const mode = latestBattle.gameMode.name;
        const arena = latestBattle.arena.name;
        const { team, opponent } = latestBattle;
        let result: 'win' | 'loss' | 'draw' = 'draw';

        console.log(latestBattle);

        const formattedTeam: Array<ClashRoyalePlayer> = [];
        const formattedOpponent: Array<ClashRoyalePlayer> = [];

        team.forEach(player => {
            const formattedCards: Array<{ name: string }> = [];

            player.cards.forEach(card => {
                formattedCards.push({ name: card.name });
            });

            formattedTeam.push({
                name: player.name,
                trophies: player.startingTrophies,
                cards: formattedCards,
                elixirLeaked: player.elixirLeaked
            });
        });

        opponent.forEach(player => {
            const formattedCards: Array<{ name: string }> = [];

            player.cards.forEach(card => {
                formattedCards.push({ name: card.name });
            });

            formattedOpponent.push({
                name: player.name,
                trophies: player.startingTrophies,
                cards: formattedCards,
                elixirLeaked: player.elixirLeaked
            });
        });

        const totalTeamCrowns = team.reduce((sum, p) => sum + (p.crowns ?? 0), 0);
        const totalOpponentCrowns = opponent.reduce((sum, p) => sum + (p.crowns ?? 0), 0);

        if (totalTeamCrowns > totalOpponentCrowns) {
            result = 'win';
        } else if (totalTeamCrowns < totalOpponentCrowns) {
            result = 'loss';
        }

        const resultBattle: ClashRoyaleResult = {
            mode,
            arena,
            result,
            team: formattedTeam,
            opponent: formattedOpponent
        };

        console.log(`New Clash Royale match detected for ${tag}:`, resultBattle);
        return resultBattle;
    } catch (err) {
        console.error('Failed to fetch Clash Royale battlelog:', err);
        return null;
    }
}

export default clashroyaleGameFinished;
