import express from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    next(error);
  }
});

export default router;