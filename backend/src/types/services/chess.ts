// Chess
export interface ChessPayload {
    username: string;
    filter: string;
}

export interface ChessResult {
    username: string;
    rating: number;
    opponent: string;
    opponent_rating: number;
    result: 'win' | 'loss' | 'draw';
}
