import { IService } from "@/types/services.js";
import { Request, Response, NextFunction } from 'express';
// import { ConfidentialClientApplication, AuthorizationUrlRequest, AuthorizationCodeRequest, SilentFlowRequest } from "@azure/msal-node";
// import msalConfig from "@/config/msalConfig.js";
import jwt from 'jsonwebtoken';
import User from '@/models/user.js';
import axios from "axios";
import querystring from 'querystring';
import passport from "passport";
import { getUserIdFromExpiredToken } from '@/middlewares/authMiddleware.js';

const CLIENT_ID = process.env.MICROSOFT_CLIENT_ID!;
const CLIENT_SECRET = process.env.MICROSOFT_CLIENT_SECRET!;
const FRONTEND_REDIRECT_URI = process.env.SECURE_FRONTEND_URL!;

export default class MicrosoftService implements IService {
    // cca = new ConfidentialClientApplication(msalConfig);

    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        console.log('Microsoft Login initiated');
        passport.authenticate("azure_ad_openid", {
            scope: ["openid", "profile", "email"],
        })(req, res, next);
    };

    async callback(req: Request, res: Response): Promise<void> {
        await passport.authenticate(
            'azure_ad_openid',
            { session: true, failureRedirect: `${FRONTEND_REDIRECT_URI}/auth/login` },
            async (err, user) => {
                console.log('Callback query:', req.query);

                if (err) {
                    console.error('Microsoft OAuth error:', err);
                    res.status(401).json({ error: 'Microsoft authentication failed.' });
                    return;
                }
                if (!user) {
                    console.error('Microsoft OAuth failed: not user returned');
                    res.status(401).json({ error: 'Microsoft authentication failed: no user returned.' });
                    return;
                }

                const token = jwt.sign(
                    { user_id: user.id, email: user.email },
                    process.env.JWT_SECRET!,
                    { expiresIn: '1h' }
                );

                res.cookie('authcookie', token, {
                    httpOnly: true,
                    sameSite: 'lax',
                    secure: process.env.NODE_ENV === 'production',
                    maxAge: 4 * 60 * 60 * 1000,
                });

                res.redirect(process.env.SECURE_FRONTEND_URL!);
            })(req, res);
    };

    async refreshToken(req: Request, res: Response): Promise<void> {
        const user_id = getUserIdFromExpiredToken(req);

        if (!user_id) {
            console.log('user_id not found:', user_id);
            res.status(401).json({ error: 'Unauthorized: user not logged in.' });
            return;
        }

        console.log('User ID for token refresh:', user_id);

        try {
            const user = await User.findByPk(user_id);
            const userKey = await user?.getKey('microsoft');
            const userRefreshToken = userKey?.refresh_key;

            if (!userRefreshToken) {
                res.status(400).json({ error: 'No refresh token found for user' });
                return;
            };

            const response = await axios.post(
                'https://oauth2.googleapis.com/token',
                querystring.stringify({
                    grant_type: 'refresh_token',
                    refresh_token: userRefreshToken,
                    client_id: CLIENT_ID,
                    client_secret: CLIENT_SECRET
                }),
                { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
            );

            const { access_token, expires_in } = response.data;

            console.log('New Access Token:', access_token);
            console.log('Expires In:', expires_in);

            await user?.updateKeys('microsoft', {
                api_key: access_token,
                refresh_key: userRefreshToken,
                expires_in
            });

            res.json({ access_token, expires_in });
        } catch (err) {
            res.status(500).json({ error: String(err) });
        };
    };

    async logout(req: Request, res: Response): Promise<void> {
        const user_id = getUserIdFromExpiredToken(req);

        if (!user_id) {
            res.status(401).json({ error: 'Unauthorized: user not logged in.' });
            return;
        };

        try {
            const user = await User.findByPk(user_id);
            if (!user) {
                res.status(404).json({ error: 'User not found.' });
                return;
            }

            await user.updateKeys('google', {
                api_key: '',
                refresh_key: '',
                expires_in: 0
            });

            res.clearCookie('authcookie', {
                httpOnly: true,
                sameSite: 'lax',
                secure: process.env.NODE_ENV === 'production'
            });

            res.redirect(`${process.env.SECURE_FRONTEND_URL}/auth/login`);
        } catch (err) {
            res.status(500).json({ error: String(err) });
        };
    };

    // async callback(req: Request, res: Response): Promise<void> {
};

    //     async refreshToken(req: any, res: Response): Promise<void> {




    // eslint-disable-next-line class-methods-use-this
//     async login(req: Request, res: Response, next: NextFunction): Promise<void> {
//         const authCodeUrlParameters: AuthorizationUrlRequest = {
//             scopes: ["user.read"],
//             redirectUri: process.env.MICROSOFT_CALLBACK_URL!,
//         };
//         try {
//             const authCodeUrl = await this.cca.getAuthCodeUrl(authCodeUrlParameters);
//             res.redirect(authCodeUrl);
//         } catch (error) {
//             console.log(error);
//             res.status(500).send("Error generating auth URL");
//         }
//     };

//     async logout(req: any, res: Response): Promise<void> {
//         req.session.destroy(() => {
//             const logoutUri = `https://login.microsoftonline.com/common/oauth2/v2.0/logout?post_logout_redirect_uri=${process.env.MICROSOFT_POST_LOGOUT_REDIRECT_URL}`;
//             res.redirect(logoutUri);
//         });
//     };

//     async setCookies(req: Request, res: Response) {
//         const token = jwt.sign({ user_id: (user as User).id, email: (user as User).email }, process.env.JWT_SECRET!, { expiresIn: '1h' });

//         res.cookie('authcookie', token, {
//             maxAge: 4 * 60 * 60 * 1000,
//             httpOnly: true,
//             sameSite: 'lax',
//             secure: process.env.NODE_ENV === 'production'
//         });
//     };

//     async callback(req: Request, res: Response): Promise<void> {
//         console.log("# Microsoft code: ", req.query.code);

//         const tokenRequest: AuthorizationCodeRequest = {
//             code: req.query.code as string,
//             scopes: ["user.read"],
//             redirectUri: process.env.MICROSOFT_CALLBACK_URL!,
//         };

//         try {
//             const response = await this.cca.acquireTokenByCode(tokenRequest);
//             // req.session.user = response?.account;
//             // req.session.accessToken = response?.accessToken;

//             this.setCookies(req, res);


//             res.redirect(process.env.SECURE_FRONTEND_URL!);
//         } catch (error) {
//             console.log(error);
//             res.status(500).send("Error acquiring token");
//         };
//     };

//     async refreshToken(req: any, res: Response): Promise<void> {
//         if (!req.session.user) {
//             res.status(401).json({ error: "Not authenticated" });
//             return;
//         }

//         const silentRequest: SilentFlowRequest = {
//             account: req.session.user,
//             scopes: ["user.read"], // same scopes used before
//         };

//         try {
//             const tokenResponse = await this.cca.acquireTokenSilent(silentRequest);
//             if (tokenResponse) {
//                 req.session.accessToken = tokenResponse.accessToken;
//                 res.json({
//                     accessToken: tokenResponse.accessToken,
//                     expiresOn: tokenResponse.expiresOn,
//                 });
//                 return;
//             } else {
//                 throw new Error("No token response");
//             }
//         } catch (err) {
//             console.error("Silent token refresh failed:", err);
//             res.status(401).json({ error: "Token refresh failed. Please log in again.",});
//         };
//     };

// };
