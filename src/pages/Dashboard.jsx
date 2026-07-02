import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { api } from '../api/client';
import { formatMoney, currentMonth } from '../utils/format';

const COLORS = [
  '#6366f1',
  '#a855f7',
  '#ec4899',
  '#f59e0b',
  '#10b981',
  '#06b6d4',
  '#f43f5e',
  '#84cc16',
];

export default function Dashboard() {
  const [month, setMonth] = useState(currentMonth());
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api
      .summary(month)
      .then((data) => {
        if (!cancelled) setSummary(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [month]);

  const breakdown = summary?.expensesByCategory || [];

  return (
    <div>
      <div className="between">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Your monthly overview at a glance.</p>
        </div>
        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor="month">Month</label>
          <input
            id="month"
            className="input"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      {loading ? (
        <div className="empty">Loading summary…</div>
      ) : (
        <>
          <div className="grid stat-grid">
            <div className="card stat">
              <span className="label">Income</span>
              <span className="value income">
                {formatMoney(summary?.totalIncome)}
              </span>
            </div>
            <div className="card stat">
              <span className="label">Expenses</span>
              <span className="value expense">
                {formatMoney(summary?.totalExpense)}
              </span>
            </div>
            <div className="card stat">
              <span className="label">Net balance</span>
              <span
                className="value"
                style={{
                  color:
                    (summary?.netBalance ?? 0) >= 0
                      ? 'var(--income)'
                      : 'var(--expense)',
                }}
              >
                {formatMoney(summary?.netBalance)}
              </span>
            </div>
          </div>

          <div
            className="grid section-gap summary-grid"
            style={{ gridTemplateColumns: '1fr 1fr' }}
          >
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Expenses by category</h3>
              {breakdown.length === 0 ? (
                <div className="empty">No expenses recorded this month.</div>
              ) : (
                <div style={{ width: '100%', height: 240 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={breakdown}
                        dataKey="total"
                        nameKey="categoryName"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={95}
                        paddingAngle={2}
                      >
                        {breakdown.map((entry, i) => (
                          <Cell
                            key={entry.categoryId || i}
                            fill={COLORS[i % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => formatMoney(value)}
                        contentStyle={{
                          background: '#1f232c',
                          border: '1px solid #2a2f3a',
                          borderRadius: 10,
                          color: '#e6e8ee',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="card">
              <h3 style={{ marginTop: 0 }}>Breakdown</h3>
              {breakdown.length === 0 ? (
                <div className="empty muted">Nothing to show yet.</div>
              ) : (
                <div className="chart-legend">
                  {breakdown.map((entry, i) => (
                    <div className="legend-item" key={entry.categoryId || i}>
                      <span
                        className="legend-swatch"
                        style={{ background: COLORS[i % COLORS.length] }}
                      />
                      <span>{entry.categoryName}</span>
                      <span className="muted">({entry.count})</span>
                      <span className="legend-amount">
                        {formatMoney(entry.total)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
