import axios from 'axios';

// Types
import { ActionPayload } from '@/types/action/action.js';
import { ClashRoyalePayload, ClashRoyaleResult, ClashRoyaleObject, ClashRoyalePlayer } from '@/types/services/supercell/clashroyale.js';

// Hooks
import { isHookTriggered } from '@/engine/hooker/handler.js';

const cache = new Map<number, string>();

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

        if (!isHookTriggered(payload.action_code, payload.payload, cache, res.data ?? [])) {
            return null;
        }

        const battles: Array<ClashRoyaleObject> = res.data;
        const latestBattle: ClashRoyaleObject = battles[0];

        // Add in cache the match
        cache.set(payload.area_id, latestBattle.battleTime);

        const mode = latestBattle.gameMode.name;
        const arena = latestBattle.arena.name;
        const { team, opponent } = latestBattle;

        let result: 'win' | 'loss' | 'draw' = 'draw';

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
