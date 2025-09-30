import { Request, Response } from 'express';
import querystring from 'querystring';
import dotenv from 'dotenv';
import { IService } from '@/types/services.js';

dotenv.config();

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID as string;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET as string;
const SCOPE = 'user-modify-playback-state';
const REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI as string;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface AuthRequest extends Request {
    user?: { user_id: number; email: string };
}

export default class SpotifyService implements IService {
    // eslint-disable-next-line class-methods-use-this
    async login(req: Request, res: Response): Promise<{ message: string }> {
        const params = querystring.stringify({
            response_type: 'code',
            client_id: CLIENT_ID,
            scope: SCOPE,
            redirect_uri: REDIRECT_URI
        });
        console.log('Spotify Login successful');
        res.redirect(`https://accounts.spotify.com/authorize?${params}`);
        return { message: 'Spotify Login successful' };
    }

    // eslint-disable-next-line
    async callback(req: Request, res: Response): Promise<{ message: string }> {
        return { message: 'SPOTIFY callback' };
    }

    // eslint-disable-next-line
    async refreshToken(req: Request, res: Response): Promise<{ message: string }> {
        return { message: 'SPOTIFY refresh' };
    }

    // eslint-disable-next-line
    async logout(req: Request, res: Response): Promise<{ message: string }> {
        return { message: 'SPOTIFY logout' };
    }
}

// export const SpotifyLogin = (req: AuthRequest, res: Response) => {
//     const params = querystring.stringify({
//         response_type: 'code',
//         client_id: CLIENT_ID,
//         scope: SCOPE,
//         redirect_uri: REDIRECT_URI
//     });
//     console.log('Spotify Login successful');

//     res.redirect('https://accounts.spotify.com/authorize?' + params);
// };

// export const SpotifyCallback = async (req: AuthRequest, res: Response) => {
//     if (typeof req.query.code !== 'string') {
//         return res.status(400).json({ error: 'Missing code parameter' });
//     }
//     const code = req.query.code;

//     try {
//         const response = await axios.post(
//             'https://accounts.spotify.com/api/token',
//             querystring.stringify({
//                 grant_type: 'authorization_code',
//                 code,
//                 redirect_uri: REDIRECT_URI,
//                 client_id: CLIENT_ID,
//                 client_secret: CLIENT_SECRET
//             }),
//             { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
//         );
//         const { access_token, refresh_token, expires_in } = response.data;

//         if (!req.user) {
//             return res.status(401).json({ error: 'User not authenticated' });
//         }
//         console.log('User ID from JWT:', req.user.user_id);
//         console.log('Spotify OAuth successful');
//         console.log('Access Token:', access_token);
//         console.log('Refresh Token:', refresh_token);
//         console.log('Expires In:', expires_in);

//         const user = await User.findByPk(req.user.user_id);

//         await user?.updateKeys('spotify', { api_key: access_token, refresh_key: refresh_token, expires_in: expires_in });
//         res.json({ access_token, refresh_token, expires_in });
//     } catch (err) {
//         if (err instanceof Error) {
//             res.status(500).json({ error: err.message });
//         } else {
//             res.status(500).json({ error: String(err) });
//         }
//     }
// };

// export const SpotifyRefreshToken = async (req: AuthRequest, res: Response) => {
//     const user_id = req.user?.user_id;
//     if (!user_id) {
//         return res.status(401).json({ error: 'Unauthorized: user not logged in.' });
//     }
//     console.log('User ID for token refresh:', user_id);

//     const user = await User.findByPk(user_id);
//     const userKey = await user?.getKey('spotify');
//     const userRefreshToken = userKey?.refresh_key;

//     if (!userRefreshToken) {
//         return res.status(400).json({ error: 'No refresh token found for user' });
//     }

//     try {
//         const response = await axios.post(
//             'https://accounts.spotify.com/api/token',
//             querystring.stringify({
//                 grant_type: 'refresh_token',
//                 refresh_token: userRefreshToken,
//                 client_id: CLIENT_ID,
//                 client_secret: CLIENT_SECRET
//             }),
//             { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
//         );
//         const { access_token, expires_in } = response.data;

//         console.log('New Access Token:', access_token);
//         console.log('Expires In:', expires_in);

//         await user?.updateKeys('spotify', { api_key: access_token, refresh_key: userRefreshToken, expires_in: expires_in });

//         res.json({ access_token, expires_in });
//     } catch (err) {
//         res.status(500).json({ error: String(err) });
//     }
// };
