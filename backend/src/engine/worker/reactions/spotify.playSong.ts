import axios from 'axios';

// Types
import { ReactionPayload } from '@/types/reaction/reaction.js';
import { SpotifyPlaySongPayload, SpotifyPlaySongResult } from '@/types/services/spotify.js';

// Models
import Key from '@/models/key.js';
import User from '@/models/user.js';

// Utils
import refreshSpotifyAccessToken from '@/utils/spotifyRefresh.js';

async function getSpotifyKey(userId: number): Promise<Key | null> {
    const user = await User.findByPk(userId);

    if (!user) {
        return null;
    }

    const key = await Key.findOne({
        where: { user_id: user.id, service_code: 'spotify' }
    });

    return key;
}

export async function spotifyPlaySong(payload: ReactionPayload<SpotifyPlaySongPayload>): Promise<SpotifyPlaySongResult | null> {
    const key = await getSpotifyKey(payload.user_id);

    if (!key) {
        console.log('Cannot get Spotify key');
        return null;
    }

    const { artist, track } = payload.payload;

    if (!artist || !track) {
        throw new Error('Missing required field: track or track_uri');
    }

    const accessToken = await refreshSpotifyAccessToken(payload.user_id);

    let finalTrackUri = '';

    const query = encodeURIComponent(`${track} artist:${artist}`);

    try {
        const searchRes = await axios.get(`https://api.spotify.com/v1/search?q=${query}&type=track&limit=1`, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        const firstTrack = searchRes.data.tracks.items[0];
        if (firstTrack) {
            finalTrackUri = firstTrack.uri;
            console.log(`Found Spotify track: ${firstTrack.name} (${firstTrack.uri})`);
        } else {
            console.warn('No track found for query:', query);
            return null;
        }
    } catch (err: unknown) {
        if (err instanceof Error) {
            console.error('Spotify search failed:', err.message);
        } else {
            console.error('Spotify search failed', err);
        }
        return null;
    }

    if (!finalTrackUri) {
        console.error('SpotifyPlayTrack: No valid track URI found');
        return null;
    }

    try {
        await axios.put(
            `https://api.spotify.com/v1/me/player/play`,
            { uris: [finalTrackUri] },
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log('Playing track on Spotify:', finalTrackUri);

        return {
            artist,
            track,
            track_uri: finalTrackUri,
            web_link: `https://open.spotify.com/track/${finalTrackUri.split(':').pop()}`
        };
    } catch (err: unknown) {
        if (err instanceof Error) {
            console.error('Failed to play Spotify track:', err.message);
        } else {
            console.error('Failed to play Spotify track', err);
        }
        return null;
    }
}

export default spotifyPlaySong;
