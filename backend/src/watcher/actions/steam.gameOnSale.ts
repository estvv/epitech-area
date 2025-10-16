import axios from 'axios';
import type { ActionPayload } from '../../types/actions.js';
import { SteamGamePayload, SteamGameResult } from '../../types/services/steam.js';

let seenCache: number = 0; // stores last discount percentage

export async function steamGameOnSale(payload: ActionPayload<SteamGamePayload>): Promise<SteamGameResult | null>
{
    const payloadData: SteamGamePayload = payload.payload;
    let gameId: string;
    let discountPercent: number = 0;

    console.log("##STEAM");

    if (payloadData.gameId) {
        gameId = payloadData.gameId;
    } else {
        gameId = "440"
    }

    const url = `https://store.steampowered.com/api/appdetails?appids=${gameId}`
    console.log("gameID: ", gameId);

    try {
        const res = await axios.get(url);
        const { data } = res.data;

        if (data.price_overview.discount_percent) {
            discountPercent = Number(data.price_overview.discount_percent);
            if (discountPercent !== seenCache) {
                seenCache = discountPercent;
                if (discountPercent > 0) {
                    return {gameId,
                        gameName: data.name,
                        salePercentage: data.price_overview.discount_percent,
                        price: data.price_overview.final_formatted };
                }
            }
        }
        return null;
    } catch (err) {
        console.error(`Failed to fetch steam data for game ${gameId}:`, err);
        return null;
    }

    // const url = ` https://store.steampowered.com/api/appdetails?appids=440`
    // `api/storesearch/?term="Team fortress 2"&l=english&cc=us`

}

export default steamGameOnSale;
