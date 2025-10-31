import { Router } from 'express';

// Controllers
import {
    userRegister,
    userLogin,
    userLogout,
    confirmEmail,
    resendConfirmationEmail,
    forgotPassword,
    resetPassword
} from '../controllers/authController.js';

const router = Router();

router.post('/register', userRegister);
router.post('/login', userLogin);
router.post('/logout', userLogout);
router.get('/confirm-email', confirmEmail);
router.post('/resend-confirmation-email', resendConfirmationEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;
