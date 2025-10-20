export type SteamGamePayload = {
    name: string;
};

export type SteamGameResult = {
    name: string;
    sale_percentage: number;
    price: string;
};

export type SteamPriceOverview = {
    currency: string;
    initial: number;
    final: number;
    discount_percent: number;
    final_formatted: string;
};

export type SteamGameData = {
    type: string;
    name: string;
    steam_appid: number;
    price_overview?: SteamPriceOverview;
};

export type SteamObject = {
    success: boolean;
    data: {
        [key: string]: {
            data: SteamGameData;
        };
    };
};

export type SteamSearchResponse = {
    data: {
        total: number;
        items: Array<{
            name: string;
            id: number;
        }>;
    };
};
