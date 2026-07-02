import { useEffect, useState, useCallback } from 'react';
import { api } from '../api/client';
import { formatMoney, formatDate, currentMonth, todayISODate } from '../utils/format';

const emptyForm = {
  type: 'expense',
  amount: '',
  categoryId: '',
  date: todayISODate(),
  note: '',
};

export default function Transactions() {
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState({
    month: currentMonth(),
    type: '',
    category: '',
  });
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { transactions } = await api.listTransactions(filters);
      setTransactions(transactions);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    api
      .listCategories()
      .then(({ categories }) => setCategories(categories))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  // Categories available for the currently selected transaction type.
  const formCategories = categories.filter((c) => c.type === form.type);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setFormError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!form.categoryId) {
      setFormError('Please select a category.');
      return;
    }

    const payload = {
      type: form.type,
      amount: Number(form.amount),
      categoryId: form.categoryId,
      date: new Date(form.date).toISOString(),
      note: form.note.trim(),
    };

    setSaving(true);
    try {
      if (editingId) {
        await api.updateTransaction(editingId, payload);
      } else {
        await api.createTransaction(payload);
      }
      resetForm();
      await loadTransactions();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(t) {
    setEditingId(t._id);
    setFormError('');
    setForm({
      type: t.type,
      amount: String(t.amount),
      categoryId: t.categoryId?._id || t.categoryId || '',
      date: new Date(t.date).toISOString().slice(0, 10),
      note: t.note || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await api.deleteTransaction(id);
      if (editingId === id) resetForm();
      await loadTransactions();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h1 className="page-title">Transactions</h1>
      <p className="page-sub">Record and manage your income and expenses.</p>

      {/* Create / edit form */}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>
          {editingId ? 'Edit transaction' : 'Add transaction'}
        </h3>
        {formError && <div className="alert">{formError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <div className="field">
              <label>Type</label>
              <select
                className="select"
                value={form.type}
                onChange={(e) =>
                  setForm((f) => ({ ...f, type: e.target.value, categoryId: '' }))
                }
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div className="field">
              <label>Amount</label>
              <input
                className="input"
                type="number"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                required
              />
            </div>
            <div className="field">
              <label>Category</label>
              <select
                className="select"
                value={form.categoryId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, categoryId: e.target.value }))
                }
                required
              >
                <option value="">Select…</option>
                {formCategories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Date</label>
              <input
                className="input"
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                required
              />
            </div>
          </div>
          <div className="field">
            <label>Note (optional)</label>
            <input
              className="input"
              type="text"
              maxLength={500}
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              placeholder="e.g. Groceries at the market"
            />
          </div>
          <div className="row">
            <button className="btn" disabled={saving}>
              {saving
                ? 'Saving…'
                : editingId
                  ? 'Update transaction'
                  : 'Add transaction'}
            </button>
            {editingId && (
              <button type="button" className="btn ghost" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Filters */}
      <div className="card section-gap">
        <div className="row">
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Month</label>
            <input
              className="input"
              type="month"
              value={filters.month}
              onChange={(e) =>
                setFilters((f) => ({ ...f, month: e.target.value }))
              }
            />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Type</label>
            <select
              className="select"
              value={filters.type}
              onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}
            >
              <option value="">All</option>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Category</label>
            <select
              className="select"
              value={filters.category}
              onChange={(e) =>
                setFilters((f) => ({ ...f, category: e.target.value }))
              }
            >
              <option value="">All</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="spacer" />
          <button
            className="btn ghost"
            onClick={() =>
              setFilters({ month: currentMonth(), type: '', category: '' })
            }
          >
            Reset
          </button>
        </div>
      </div>

      {error && <div className="alert section-gap">{error}</div>}

      {/* Table */}
      <div className="card section-gap">
        {loading ? (
          <div className="empty">Loading transactions…</div>
        ) : transactions.length === 0 ? (
          <div className="empty">No transactions match these filters.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Note</th>
                <th>Type</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t._id}>
                  <td>{formatDate(t.date)}</td>
                  <td>{t.categoryId?.name || '—'}</td>
                  <td className="muted">{t.note || '—'}</td>
                  <td>
                    <span className={`pill ${t.type}`}>{t.type}</span>
                  </td>
                  <td
                    style={{
                      textAlign: 'right',
                      fontWeight: 600,
                      color:
                        t.type === 'income'
                          ? 'var(--income)'
                          : 'var(--expense)',
                    }}
                  >
                    {t.type === 'income' ? '+' : '-'}
                    {formatMoney(t.amount)}
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      className="btn ghost sm"
                      onClick={() => startEdit(t)}
                    >
                      Edit
                    </button>{' '}
                    <button
                      className="btn danger sm"
                      onClick={() => handleDelete(t._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
