import express from 'express';
import { check } from 'express-validator';
import { requireAuth } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validation.js';
import { 
  getHabits, createHabit, updateHabit, deleteHabit, logHabit, getHabitStats 
} from '../controllers/habitController.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', getHabits);
router.get('/stats', getHabitStats);

router.post('/', [
  check('name', 'Name is required').notEmpty(),
  handleValidationErrors
], createHabit);

router.put('/:id', updateHabit);
router.delete('/:id', deleteHabit);

router.post('/:id/log', [
  check('completed', 'Completed boolean is required').isBoolean(),
  handleValidationErrors
], logHabit);

export default router;
