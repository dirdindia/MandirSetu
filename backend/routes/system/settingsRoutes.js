import express from 'express';
import {
  getSettings,
  updateHelplineSettings,
  updateSettingsSection,
} from '../../controllers/system/settingsController.js';
import verifyToken from '../../middleware/verifyToken.js';

const router = express.Router();

router.get('/', getSettings);
router.put('/helpline', verifyToken, updateHelplineSettings);
router.put('/:section', verifyToken, updateSettingsSection);

export default router;
