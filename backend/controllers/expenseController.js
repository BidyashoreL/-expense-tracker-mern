import Expense from '../models/Expense.js';
import mongoose from 'mongoose';

// POST /api/expenses
export const addExpense = async (req, res) => {
  const { userId, amount, category } = req.body;
  try {
    const expense = await Expense.create({ userId, amount, category });
    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/expenses/summary/:userId
export const getSummary = async (req, res) => {
  const { userId } = req.params;
  try {
    const objectId = new mongoose.Types.ObjectId(userId);
    const categoryTotals = await Expense.aggregate([
      { $match: { userId: objectId } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]);

    const finalTotal = categoryTotals.reduce((acc, c) => acc + c.total, 0);
    res.json({ categoryTotals, finalTotal });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/expenses/:userId  (all expenses list)
export const getExpenses = async (req, res) => {
  const { userId } = req.params;
  try {
    const objectId = new mongoose.Types.ObjectId(userId);
    const expenses = await Expense.find({ userId: objectId }).sort({ date: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};