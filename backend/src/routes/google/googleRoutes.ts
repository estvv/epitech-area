import { Router } from 'express';
import { GoogleLogin, GoogleCallback } from '../../controllers/google/googleAuthControllers.js';
import passport from 'passport';

const router = Router();

router.get('/login', GoogleLogin);
router.get('/callback', passport.authenticate('google', { session: false, failureRedirect: '/api/auth/oauth2/google/login' }), GoogleCallback);

export default router;
