import express from 'express';
import { register, login, authMiddleware } from '../controllers/userController.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

export { authMiddleware };
export default router;
