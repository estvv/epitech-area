// Spotify
export type SpotifyPlaySongPayload = {
    artist: string;
    track: string;
};

export type SpotifyPlaySongResult = {
    artist: string;
    track: string;
    track_uri: string;
    web_link: string;
};
