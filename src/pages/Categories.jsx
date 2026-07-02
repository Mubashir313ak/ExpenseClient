import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const { categories } = await api.listCategories();
      setCategories(categories);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setFormError('');
    if (!name.trim()) {
      setFormError('Category name is required.');
      return;
    }
    setSaving(true);
    try {
      await api.createCategory({ name: name.trim(), type });
      setName('');
      setType('expense');
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(cat) {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await api.deleteCategory(cat._id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const income = categories.filter((c) => c.type === 'income');
  const expense = categories.filter((c) => c.type === 'expense');

  return (
    <div>
      <h1 className="page-title">Categories</h1>
      <p className="page-sub">
        Organize transactions. Default categories can&apos;t be removed.
      </p>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Add category</h3>
        {formError && <div className="alert">{formError}</div>}
        <form onSubmit={handleCreate}>
          <div className="row">
            <div className="field" style={{ marginBottom: 0, flex: 1, minWidth: 200 }}>
              <label>Name</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Entertainment"
                maxLength={60}
              />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Type</label>
              <select
                className="select"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div className="field" style={{ marginBottom: 0, alignSelf: 'flex-end' }}>
              <button className="btn" disabled={saving}>
                {saving ? 'Adding…' : 'Add'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {error && <div className="alert section-gap">{error}</div>}

      {loading ? (
        <div className="empty">Loading categories…</div>
      ) : (
        <div
          className="grid section-gap summary-grid"
          style={{ gridTemplateColumns: '1fr 1fr' }}
        >
          <CategoryList
            title="Expense categories"
            items={expense}
            onDelete={handleDelete}
          />
          <CategoryList
            title="Income categories"
            items={income}
            onDelete={handleDelete}
          />
        </div>
      )}
    </div>
  );
}

function CategoryList({ title, items, onDelete }) {
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      {items.length === 0 ? (
        <div className="empty muted">None yet.</div>
      ) : (
        <table className="table">
          <tbody>
            {items.map((c) => (
              <tr key={c._id}>
                <td>{c.name}</td>
                <td style={{ width: 90 }}>
                  {c.isDefault && <span className="pill default">default</span>}
                </td>
                <td style={{ textAlign: 'right', width: 90 }}>
                  {!c.isDefault && (
                    <button
                      className="btn danger sm"
                      onClick={() => onDelete(c)}
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
