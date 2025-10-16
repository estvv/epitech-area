export type SteamGamePayload = {
    gameId: string | null;
    gameName: string | null;
}

export type SteamGameResult = {
    gameId: string | null;
    gameName: string | null;
    salePercentage: string;
    price: string;
}
