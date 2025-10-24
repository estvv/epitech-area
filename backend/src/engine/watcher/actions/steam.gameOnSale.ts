import axios from 'axios';

// Types
import { ActionPayload } from '@/types/action/action.js';
import { SteamGamePayload, SteamGameResult, SteamSearchResponse, SteamObject } from '@/types/services/steam.js';

const cache = new Map<number, SteamGameResult>();

async function getGameIdFromName(name: string): Promise<number | null> {
    try {
        const url = `https://store.steampowered.com/api/storesearch/?term="${encodeURIComponent(name)}"&l=english&cc=us`;
        const response: SteamSearchResponse = await axios.get(url);

        if (response.data.total <= 0) {
            console.error(`Steam.getGameOnSale: no game found for "${name}"`);
            return null;
        }

        return response.data.items[0].id;
    } catch (err) {
        console.error(`Failed to fetch Steam ID for "${name}":`, err);
        return null;
    }
}

export async function steamGameOnSale(payload: ActionPayload<SteamGamePayload>): Promise<SteamGameResult | null> {
    const { name } = payload.payload;
    const gameId = await getGameIdFromName(name);

    if (!gameId) {
        console.error("Can't find an ID for the game", name);
        return null;
    }

    try {
        const response: SteamObject = await axios.get(
            `https://store.steampowered.com/api/appdetails?appids=${gameId.toString()}&filters=basic,price_overview`
        );
        const game = response.data[gameId.toString()];
        const result: SteamGameResult = {
            name,
            sale_percentage: game.data.price_overview?.discount_percent || 0,
            price: game.data.price_overview?.final_formatted || 'N/A'
        };

        if (!cache.get(payload.area_id)) {
            cache.set(payload.area_id, result);
            return result;
        }

        console.log(cache.get(payload.area_id));
        console.log(result);

        const priceChanged = cache.get(payload.area_id)?.price !== result.price;
        const discountChanged = cache.get(payload.area_id)?.sale_percentage !== result.sale_percentage;

        if (priceChanged || discountChanged) {
            cache.set(payload.area_id, result);
            return result;
        }

        return null;
    } catch (err) {
        console.error(`Failed to fetch Steam data for game ${name}:`, err);
        return null;
    }
}

export default steamGameOnSale;
