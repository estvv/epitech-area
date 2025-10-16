// Brawl Stars
export interface BrawlStarsPlayer {
    name: string;
    brawler: {
        name: string;
        power: number;
        trophies: number;
    };
}

// export interface BrawlStarsTeams {
//     players: Array<BrawlStarsPlayer>;
// };

export interface BrawlStarsObject {
    battleTime: string;
    event: {
        mode: string;
        map: string;
    };
    battle: {
        type: string;
        result: string;
        duration: number;
        starPlayer: {
            name: string;
        };
        teams: Array<Array<BrawlStarsPlayer>>;
    };
}

export interface BrawlStarsPayload {
    tag: string;
}

export interface BrawlStarsResult {
    mode: string;
    map: string;
    type: string;
    duration: number;
    result: string;
    star_player: {
        name: string;
    };
    players: Array<{
        name: string;
        brawler: string;
        trophies: number;
    }>;
}
