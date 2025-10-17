import axios from 'axios';

// Types
import { ActionPayload } from '@/types/action/action.js';
import { OpenweatherPayload, OpenweatherResult } from '@/types/services/openweather.js';

// Models
import User from '@/models/user.js';
import Key from '@/models/key.js';

const seenCache = new Map<number, { raining: boolean; lastCheck: number }>();

async function getOpenWeatherKey(userId: number): Promise<Key | null> {
    const user = await User.findByPk(userId);

    if (!user) {
        return null;
    }
    return user.getKey('openweather');
}

export async function openweatherRainAtLocation(payload: ActionPayload<OpenweatherPayload>): Promise<OpenweatherResult | null> {
    const key = await getOpenWeatherKey(payload.user_id);

    if (!key) {
        console.error("Can't find OpenWeather key for user", payload.user_id);
        return null;
    }

    const apiKey = key.api_key;
    const { city, country } = payload.payload;

    if (!city || !country) {
        console.error('Missing city or country in OpenWeather payload');
        return null;
    }

    const now = Date.now();
    const lastState = seenCache.get(payload.area_id) || { raining: false, lastCheck: 0 };

    if (now - lastState.lastCheck < 10 * 60 * 1000) {
        return null;
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)},${encodeURIComponent(country)}&appid=${apiKey}&units=metric`;

    console.log('Querying: ', url);

    try {
        const res = await axios.get(url);
        // eslint-disable-next-line prefer-destructuring
        const data = res.data;
        const hasRain =
            (data.weather && Array.isArray(data.weather) && data.weather.some((w: any) => w.main.toLowerCase().includes('rain'))) ||
            data.rain !== undefined;

        seenCache.set(payload.area_id, { raining: hasRain, lastCheck: now });

        if (hasRain && hasRain !== lastState.raining) {
            return { city, country, precipitation: true };
        }

        return null;
    } catch (err) {
        console.error(`Failed to fetch OpenWeather data for ${city}, ${country}:`, err);
        return null;
    }
}

export default openweatherRainAtLocation;
