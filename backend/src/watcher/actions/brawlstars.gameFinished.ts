import axios from 'axios';
import type { ActionPayload } from '@/types/actions.js';
import { BrawlStarsPayload, BrawlStarsResult } from '@/types/services/brawlstars.js';

const seenCache = new Map<number, string>();

export async function brawlstarsGameFinished(payload: ActionPayload<BrawlStarsPayload>): Promise<BrawlStarsResult | null> {
    const { tag, filter } = payload.payload;

    if (!tag) {
        console.error('Missing playerTag in payload');
        return null;
    }

    const token = process.env.BRAWL_STARS_TOKEN;
    if (!token) {
        console.error('Missing BRAWL_STARS_TOKEN in environment variables');
        return null;
    }

    try {
        const res = await axios.get(`https://api.brawlstars.com/v1/players/%23${encodeURIComponent(tag)}/battlelog`, {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json'
            }
        });

        const battles = res.data.items ?? [];
        if (battles.length === 0) return null;

        const latestBattle = battles[0];
        const battleId = latestBattle.battleTime;

        const lastBattleId = seenCache.get(payload.area_id) || null;

        if (!lastBattleId) {
            seenCache.set(payload.area_id, battleId);
            return null;
        }

        if (lastBattleId === battleId) {
            return null;
        }

        seenCache.set(payload.area_id, battleId);

        const { battle, event } = latestBattle;

        const outcome = battle?.result ?? 'unknown';
        if (filter !== 'any' && filter !== outcome) {
            return null;
        }

        const resultObj: BrawlStarsResult = {
            name: latestBattle.player?.name,
            mode: battle.mode,
            map: event.map,
            type: battle.type,
            duration: battle.duration,
            result: outcome,
            trophy_change: battle.trophyChange ?? 0,
            star_player: battle.starPlayer ? { name: battle.starPlayer.name } : { name: '' },
            players: battle.teams
                ? battle.teams.flat().map((p: any) => ({ name: p.name, brawler: p.brawler.name, trophies: p.brawler.trophies }))
                : []
        };

        console.log(`New Brawl Stars match detected for ${tag}:`, resultObj);
        return resultObj;
    } catch (err) {
        if (axios.isAxiosError(err) && err.response) {
            console.error(`HTTP ${err.response.status}:`, err.response.data);
        } else {
            console.error('Failed to fetch Brawl Stars battlelog:', err);
        }
        return null;
    }
}

export default brawlstarsGameFinished;
