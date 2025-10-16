// Clash Royale
export interface ClashRoyalePlayer {
    name: string;
    trophies: number;
    cards: Array<{
        name: string;
    }>;
    elixirLeaked: number;
}

export interface ClashRoyalePlayerObject {
    name: string;
    crowns: number;
    startingTrophies: number;
    cards: Array<{
        name: string;
    }>;
    elixirLeaked: number;
}

export interface ClashRoyaleObject {
    battleTime: string;
    arena: {
        name: string;
    };
    gameMode: {
        name: string;
    };
    team: Array<ClashRoyalePlayerObject>;
    opponent: Array<ClashRoyalePlayerObject>;
}

export interface ClashRoyalePayload {
    tag: string;
}

export interface ClashRoyaleResult {
    mode: string;
    arena: string;
    result: string;
    team: Array<ClashRoyalePlayer>;
    opponent: Array<ClashRoyalePlayer>;
}
