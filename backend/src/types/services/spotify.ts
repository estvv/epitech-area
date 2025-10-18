// Spotify
export interface SpotifyPlaySongPayload {
    artist: string;
    track: string;
};

export interface SpotifyPlaySongResult {
    artist: string;
    track: string;
    track_uri: string;
    web_link: string;
};
