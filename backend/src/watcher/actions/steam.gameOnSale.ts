import axios from 'axios';
import type { ActionPayload } from '../../types/actions.js';
import { SteamGamePayload, SteamGameResult } from '../../types/services/steam.js';

let seenCacheGameId: number = 0; // stores game id and last discount percentage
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
            type: string;
            name: string;
            steam_appid: number;
            required_age: string;
            is_free: boolean;
            controller_support?: string;
            detailed_description: string;
            about_the_game: string;
            short_description: string;
            supported_languages: string;
            header_image: string;
            capsule_image: string;
            capsule_imagev5: string;
            website?: string;
            pc_requirements: {
                minimum: string;
                recommended: string;
            };
            mac_requirements: {
                minimum: string;
                recommended: string;
            };
            linux_requirements: {
                minimum: string;
                recommended: string;
            };
            legal_notice?: string;
            price_overview: PriceOverview;
        };
  };
}

interface SteamItem {
    type: string;
    name: string;
    id: number;
    price?: {
        currency: string;
        initial: number;
        final: number;
    };
    tiny_image: string;
    metascore?: string;
    platforms: {
        windows: boolean;
        mac: boolean;
        linux: boolean;
    };
    streamingvideo: boolean;
    controller_support?: string;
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
        return getGameIdFromNameReq(name);
    } catch (err) {
        console.error(`Failed to fetch steam data for game ${name}:`, err);
        return null;
    }
}

async function getGameId(payloadData: SteamGamePayload): Promise<number | null>
{
    if (!payloadData.gameId && !payloadData.gameName) {
        console.error("Steam.getGameOnSale: missing gameId or gameName");
        return null;
    }
    if (payloadData.gameId) {
        return payloadData.gameId;
    } else {
        console.log(`##get from name ${payloadData.gameName}`);
        return getGameIdFromName(payloadData.gameName);
    }
}

export async function steamGameOnSale(payload: ActionPayload<SteamGamePayload>): Promise<SteamGameResult | null>
{
    console.log("##STEAM");

    const payloadData: SteamGamePayload = payload.payload;
    let discountPercent: number = 0;
    const gameId: number | null  = await getGameId(payloadData);


    if (!gameId) {
        return null;
    }
    const url = `https://store.steampowered.com/api/appdetails?appids=${gameId}&filters=basic,price_overview`
    console.log("gameID: ", gameId);

    try {
        const response = await axios.get<ApiResponse>(url);
        const [appId, { data }] = Object.entries(response.data)[0];
        const { name, price_overview } = data;

        console.log("name: ", name);

        if (price_overview.discount_percent) {
            discountPercent = Number(data.price_overview.discount_percent);
            if (discountPercent !== seenCacheDiscoutPerc || seenCacheGameId !== gameId) {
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
