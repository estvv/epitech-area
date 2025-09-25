export type ActionEvent = {
    actionCode: string;
    areaId: number;
    actionId: number;
    payload: any;
};

export type ReactionEvent = {
    reactionCode: string;
    areaId: number;
    reactionId: number;
    payload: any;
};

export function isReactionEvent(x: any): x is ReactionEvent {
    return x && typeof x.reactionCode === "string" && typeof x.reactionId === "number";
}
