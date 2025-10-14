// OpenWeather
export type OpenweatherPayload = {
    city: string;
    country: string;
    timestamp?: string;
};

export type OpenweatherResult = {
    city: string;
    country: string;
    precipitation: boolean;
};
