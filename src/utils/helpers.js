import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday, isSameDay, isSameMonth, subDays, parseISO, startOfWeek, endOfWeek } from 'date-fns';

/**
 * Calculate total expense for a specific date
 */
export function getDailyTotal(expenses, date) {
  return expenses
    .filter(e => isSameDay(parseISO(e.date), date))
    .reduce((sum, e) => sum + Number(e.amount), 0);
}

/**
 * Calculate total expense for a specific month
 */
export function getMonthlyTotal(expenses, date) {
  return expenses
    .filter(e => isSameMonth(parseISO(e.date), date))
    .reduce((sum, e) => sum + Number(e.amount), 0);
}

/**
 * Group expenses by date string
 */
export function groupByDate(expenses) {
  const groups = {};
  expenses.forEach(e => {
    const key = e.date;
    if (!groups[key]) groups[key] = [];
    groups[key].push(e);
  });
  return groups;
}

/**
 * Group expenses by category
 */
export function groupByCategory(expenses) {
  const groups = {};
  expenses.forEach(e => {
    if (!groups[e.category]) groups[e.category] = 0;
    groups[e.category] += Number(e.amount);
  });
  return groups;
}

/**
 * Get daily totals for a given month (for line chart)
 */
export function getDailyTotalsForMonth(expenses, date) {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  const days = eachDayOfInterval({ start, end });

  return days.map(day => ({
    date: format(day, 'MMM dd'),
    shortDate: format(day, 'dd'),
    amount: getDailyTotal(expenses, day),
    fullDate: format(day, 'yyyy-MM-dd'),
  }));
}

/**
 * Get last 7 days spending (for bar chart)
 */
export function getLast7DaysSpending(expenses) {
  const today = new Date();
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const day = subDays(today, i);
    days.push({
      date: format(day, 'EEE'),
      fullDate: format(day, 'MMM dd'),
      amount: getDailyTotal(expenses, day),
    });
  }
  return days;
}

/**
 * Get the highest spending day in a month
 */
export function getHighestSpendingDay(expenses, date) {
  const dailyTotals = getDailyTotalsForMonth(expenses, date);
  if (dailyTotals.length === 0) return null;
  return dailyTotals.reduce((max, day) => day.amount > max.amount ? day : max, dailyTotals[0]);
}

/**
 * Get expenses for a specific date
 */
export function getExpensesForDate(expenses, date) {
  return expenses.filter(e => isSameDay(parseISO(e.date), date));
}

/**
 * Get dates that have expenses in a given month
 */
export function getDatesWithExpenses(expenses, date) {
  const monthExpenses = expenses.filter(e => isSameMonth(parseISO(e.date), date));
  const dates = new Set(monthExpenses.map(e => e.date));
  return dates;
}

/**
 * Format currency
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
}

/**
 * Get monthly totals for the last 6 months (for trend chart)
 */
export function getMonthlyTrend(expenses) {
  const today = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    months.push({
      month: format(d, 'MMM'),
      fullMonth: format(d, 'MMM yyyy'),
      amount: getMonthlyTotal(expenses, d),
    });
  }
  return months;
}

/**
 * Category icon & color mapping
 */
export const CATEGORIES = [
  { id: 'Food', label: 'Food', icon: 'UtensilsCrossed', color: '#2E7D32' },
  { id: 'Transport', label: 'Transport', icon: 'Bus', color: '#1565C0' },
  { id: 'Shopping', label: 'Shopping', icon: 'ShoppingBag', color: '#6A1B9A' },
  { id: 'Health', label: 'Health', icon: 'HeartPulse', color: '#C62828' },
  { id: 'Leisure', label: 'Leisure', icon: 'Gamepad2', color: '#E65100' },
  { id: 'Utilities', label: 'Utilities', icon: 'Zap', color: '#F9A825' },
  { id: 'Home', label: 'Home', icon: 'Home', color: '#00695C' },
  { id: 'Other', label: 'Other', icon: 'Grid2x2', color: '#455A64' },
];

export const CATEGORY_COLORS = {
  Food: '#2E7D32',
  Transport: '#1565C0',
  Shopping: '#6A1B9A',
  Health: '#C62828',
  Leisure: '#E65100',
  Utilities: '#F9A825',
  Home: '#00695C',
  Other: '#455A64',
};
