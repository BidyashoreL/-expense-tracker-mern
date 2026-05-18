import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Health', 'Bills', 'Other'];

export default function Dashboard() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName');

  const [form, setForm] = useState({ amount: '', category: CATEGORIES[0] });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [summary, setSummary] = useState({ categoryTotals: [], finalTotal: 0 });
  const [expenses, setExpenses] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      const [sumRes, expRes] = await Promise.all([
        axios.get(`/api/expenses/summary/${userId}`),
        axios.get(`/api/expenses/${userId}`),
      ]);
      setSummary(sumRes.data);
      setExpenses(expRes.data);
    } catch {
      // silent
    }
  }, [userId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await axios.post('/api/expenses', {
        userId,
        amount: Number(form.amount),
        category: form.category,
      });
      setForm({ amount: '', category: CATEGORIES[0] });
      setSuccess('Expense added!');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add expense');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  return (
    <div className="container" style={{ maxWidth: 600 }}>
      {/* Header */}
      <div className="dashboard-header">
        <h1>Hi, {userName}</h1>
        <button className="btn-sm" onClick={handleLogout}>Logout</button>
      </div>

      {/* Add Expense */}
      <div className="card mb">
        <h2>Add Expense</h2>
        {error && <p className="msg-error">{error}</p>}
        {success && <p className="msg-success">{success}</p>}
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div className="form-group" style={{ flex: '1 1 120px', marginBottom: 0 }}>
            <label>Amount (₹)</label>
            <input
              type="number"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
          <div className="form-group" style={{ flex: '1 1 140px', marginBottom: 0 }}>
            <label>Category</label>
            <select name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ flex: '0 0 auto', justifyContent: 'flex-end' }}>
            <label style={{ visibility: 'hidden' }}>.</label>
            <button type="submit" className="btn-primary" style={{ width: 'auto', marginTop: 0 }}>
              Add
            </button>
          </div>
        </form>
      </div>

      {/* Summary */}
      <div className="card mb">
        <h2>Summary</h2>
        {summary.categoryTotals.length === 0 ? (
          <p>No expenses yet.</p>
        ) : (
          <>
            {summary.categoryTotals.map((c) => (
              <div className="total-row" key={c._id}>
                <span>{c._id}</span>
                <span>₹{c.total.toLocaleString()}</span>
              </div>
            ))}
            <div className="grand-total">
              <span>Total</span>
              <span>₹{summary.finalTotal.toLocaleString()}</span>
            </div>
          </>
        )}
      </div>

      {/* Expense List */}
      <div className="card">
        <h2>All Expenses</h2>
        {expenses.length === 0 ? (
          <p>No records.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e._id}>
                  <td>{new Date(e.date).toLocaleDateString()}</td>
                  <td>{e.category}</td>
                  <td>₹{e.amount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
