import express from 'express';
import { getSettings, updateHelplineSettings } from '../../controllers/system/settingsController.js';
import verifyToken from '../../middleware/verifyToken.js';

const router = express.Router();

router.get('/', getSettings);
router.put('/helpline', verifyToken, updateHelplineSettings);

export default router;
