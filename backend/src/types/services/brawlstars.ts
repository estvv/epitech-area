// Brawl Stars
export interface BrawlStarsPayload {
    tag: string;
}

export interface BrawlStarsResult {
    name: string;
    mode: string;
    map: string;
    type: string;
    duration: number;
    result: string;
    trophy_change: number;
    star_player: {
        name: string;
    };
    players: Array<{
        name: string;
        tag: string;
        brawler: string;
        trophies: number;
    }>;
}
