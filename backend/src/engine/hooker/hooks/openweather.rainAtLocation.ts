// Types
import { ActionPayload } from '@/types/action/action.js';
import { OpenweatherPayload } from '@/types/services/openweather.js';

// eslint-disable-next-line
export function openweatherRainAtLocationHook(payload: ActionPayload<OpenweatherPayload>, cache: Map<number, number>): boolean {
    return false;
}

export default openweatherRainAtLocationHook;
