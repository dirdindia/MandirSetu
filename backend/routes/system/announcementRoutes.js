import express from 'express';
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../../controllers/system/announcementController.js';
import verifyToken from '../../middleware/verifyToken.js';

const router = express.Router();

router.route('/')
  .get(getAnnouncements)
  .post(verifyToken, createAnnouncement);

router.route('/:id')
  .put(verifyToken, updateAnnouncement)
  .delete(verifyToken, deleteAnnouncement);

export default router;
