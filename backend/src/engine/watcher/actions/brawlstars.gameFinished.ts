import axios from 'axios';

// Types
import { ActionPayload } from '@/types/action/action.js';
import { BrawlStarsPayload, BrawlStarsResult, BrawlStarsObject } from '@/types/services/supercell/brawlstars.js';

// Hooks
import { isHookTriggered } from '@/engine/hooker/handler.js';

const cache = new Map<number, string>();

export async function brawlstarsGameFinished(payload: ActionPayload<BrawlStarsPayload>): Promise<BrawlStarsResult | null> {
    const { tag } = payload.payload;

    if (!tag) {
        console.error('Missing playerTag in payload');
        return null;
    }

    const token = process.env.BRAWL_STARS_TOKEN!;

    if (!token) {
        console.error('Missing BRAWL_STARS_TOKEN in environment variables');
        return null;
    }

    try {
        console.log('Query');
        const res = await axios.get(`https://api.brawlstars.com/v1/players/%23${encodeURIComponent(tag)}/battlelog`, {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json'
            }
        });

        if (!isHookTriggered(payload.action_code, payload.payload, cache, res.data.items ?? [])) {
            return null;
        }

        const battles: Array<BrawlStarsObject> = res.data.items;
        const latestBattle: BrawlStarsObject = battles[0];

        // Add in cache the match
        cache.set(payload.area_id, latestBattle.battleTime);

        const { mode, map } = latestBattle.event;
        const { type, result, duration, starPlayer, teams } = latestBattle.battle;
        const players: Array<{ name: string; brawler: string; trophies: number }> = [];

        teams.forEach(team => {
            team.forEach(player => {
                players.push({
                    name: player.name,
                    brawler: player.brawler.name,
                    trophies: player.brawler.trophies
                });
            });
        });

        const resultBattle: BrawlStarsResult = {
            mode,
            map,
            type,
            duration,
            result,
            star_player: starPlayer ? { name: starPlayer.name } : { name: 'unknown' },
            players
        };

        console.log(`New Brawl Stars match detected for ${tag}:`, resultBattle);

        return resultBattle;
    } catch (err) {
        console.error('Failed to fetch Brawl Stars battlelog:', err);
        return null;
    }
}

export default brawlstarsGameFinished;
