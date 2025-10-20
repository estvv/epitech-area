import axios from 'axios';
import type { ActionPayload } from '../../types/actions.js';
import { SteamGamePayload, SteamGameResult } from '../../types/services/steam.js';

let seenCacheGameId: number = 0;
let seenCacheDiscoutPerc: number = 0;
let nameCache: string = "";

interface PriceOverview {
  currency: string;
  initial: number;
  final: number;
  discount_percent: number;
  initial_formatted: string;
  final_formatted: string;
}

interface ApiResponse {
    [key: string]: {
        success: boolean;
        data: {
            name: string;
            steam_appid: number;
            is_free: boolean;
            price_overview: PriceOverview;
        };
  };
}

interface SteamItem {
    type: string;
    name: string;
    id: number;
}

interface SteamItemResponse {
  total: number;
  items: SteamItem[];
}

async function getGameIdFromNameReq(name: string): Promise<number | null>
{
    const url = `https://store.steampowered.com/api/storesearch/?term="${name}"&l=english&cc=us`;
    const response = await axios.get<SteamItemResponse>(url);
    const { total, items } = response.data;

    if (total <= 0) {
        console.error(`Steam.getGameOnSale: no game named ${name}`);
        return null;
    }
    return items[0].id;
}

async function getGameIdFromName(name: string): Promise<number | null>
{
    if (name === nameCache) {
        return seenCacheGameId;
    }
    try {
        return await getGameIdFromNameReq(name);
    } catch (err) {
        console.error(`Failed to fetch steam data for game ${name}:`, err);
        return null;
    }
}

async function getGameId(payloadData: SteamGamePayload): Promise<number | null>
{
    if (payloadData.gameId) {
        return payloadData.gameId;
    }
    if (payloadData.gameName) {
        return getGameIdFromName(payloadData.gameName);
    }
    console.error("Steam.getGameOnSale: missing gameId or gameName");
        return null;
}

export async function steamGameOnSale(payload: ActionPayload<SteamGamePayload>): Promise<SteamGameResult | null>
{
    const payloadData: SteamGamePayload = payload.payload;
    let discountPercent: number = 0;
    const gameId: number | null  = await getGameId(payloadData);

    if (!gameId) {
        return null;
    }
    const url = `https://store.steampowered.com/api/appdetails?appids=${gameId}&filters=basic,price_overview`

    try {
        const response = await axios.get<ApiResponse>(url);
        const { data } = Object.values(response.data)[0];
        const { name, price_overview } = data;

        if (price_overview.discount_percent) {
            discountPercent = Number(data.price_overview.discount_percent);
            if (discountPercent !== seenCacheDiscoutPerc || seenCacheGameId !== gameId) {
                console.log("#is on discount: ", name);
                seenCacheGameId = gameId;
                seenCacheDiscoutPerc = discountPercent;
                nameCache = name;
                if (discountPercent > 0) {
                    return {gameId,
                        gameName: name,
                        salePercentage: price_overview.discount_percent,
                        price: data.price_overview.final_formatted
                    };
                }
            }
        }
        return null;
    } catch (err) {
        console.error(`Failed to fetch steam data for game ${gameId}:`, err);
        return null;
    }
}

export default steamGameOnSale;
