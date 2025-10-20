export type SteamGamePayload = {
    gameId: number | null;
    gameName: string | null;
};

export type SteamGameResult = {
    gameId: number | null;
    gameName: string | null;
    salePercentage: number;
    price: string;
};

export interface PriceOverview {
    currency: string;
    initial: number;
    final: number;
    discount_percent: number;
    initial_formatted: string;
    final_formatted: string;
}

export interface ApiResponse {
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

export interface SteamItem {
    type: string;
    name: string;
    id: number;
}

export interface SteamItemResponse {
    total: number;
    items: SteamItem[];
}
