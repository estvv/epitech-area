import Area from '../models/area.js';
import Action from '../models/action.js';

export async function findActiveAreas() {
    return Area.findAll({ where: { is_enabled: true } });
}

export async function findActionsByArea(areaId: number) {
    return Action.findAll({ where: { area_id: areaId } });
}
