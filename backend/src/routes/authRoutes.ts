import { Router } from 'express';
import { userRegister, userLogin, userLogout, confirmEmail, resendConfirmationEmail } from '../controllers/authController.js';

const router = Router();

router.post('/register', userRegister);
router.post('/login', userLogin);
router.post('/logout', userLogout);
router.get('/confirm_email', confirmEmail);
router.post('/resend_confirmation_email', resendConfirmationEmail);

export default router;
