export type SteamGamePayload = {
    gameId: number | null;
    gameName: string | null;
}

export type SteamGameResult = {
    gameId: number | null;
    gameName: string | null;
    salePercentage: number;
    price: string;
}
