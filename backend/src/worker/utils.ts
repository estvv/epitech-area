import models from "../models/index.js";

export async function findReactionsByArea(areaId: number) {
    return models.Reaction.findOne({ where: { area_id: areaId } });
}

export async function getReactionSchema(reactionCode: string) {
    const cat = await models.ReactionCatalog.findOne({ where: { code: reactionCode } });
    return cat?.get("payload_schema");
}
