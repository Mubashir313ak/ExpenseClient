export function formatMoney(amount) {
  const n = Number(amount) || 0;
  return n.toLocaleString(undefined, {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  });
}

export function formatDate(value) {
  const d = new Date(value);
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

// Current month as YYYY-MM (used as default filter/summary period).
export function currentMonth() {
  const now = new Date();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${now.getFullYear()}-${m}`;
}

// For <input type="date"> default values.
export function todayISODate() {
  return new Date().toISOString().slice(0, 10);
}
