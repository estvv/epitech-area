// Attributes
export interface LinksActions {
    from_action_id: number | null;
    to_action_ids: Array<number> | undefined;
    to_reaction_ids: Array<number> | undefined;
}

export interface LinksAttributes {
    id: number;
    area_id: number;
    actions: Array<{
        from_action_id: number | null;
        to_action_ids: Array<number> | undefined;
        to_reaction_ids: Array<number> | undefined;
    }>;
    reactions: Array<{
        from_reaction_id: number;
        to_action_ids: Array<number> | undefined;
        to_reaction_ids: Array<number> | undefined;
    }>;
}
