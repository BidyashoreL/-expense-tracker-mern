import express from 'express';
import { addExpense, getSummary, getExpenses } from '../controllers/expenseController.js';

const router = express.Router();

router.post('/', addExpense);
router.get('/summary/:userId', getSummary);
router.get('/:userId', getExpenses);

export default router;