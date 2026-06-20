import { useMemo } from 'react';
import { format, subMonths } from 'date-fns';
import { Menu, TrendingDown, TrendingUp, Wallet, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import {
  getDailyTotal,
  getMonthlyTotal,
  getDailyTotalsForMonth,
  getLast7DaysSpending,
  getHighestSpendingDay,
  formatCurrency,
  groupByCategory,
  CATEGORY_COLORS,
} from '../utils/helpers';
import ExpenseList from './ExpenseList';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white px-3 py-2 rounded-lg shadow-lg border border-border text-xs">
        <p className="font-medium">{payload[0].payload.date || payload[0].payload.fullDate}</p>
        <p className="text-primary font-bold">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard({ expenses, onDeleteExpense }) {
  const { user, logout } = useAuth();
  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';
  const initials = displayName.slice(0, 2).toUpperCase();
  const today = new Date();
  const todayTotal = useMemo(() => getDailyTotal(expenses, today), [expenses]);
  const monthTotal = useMemo(() => getMonthlyTotal(expenses, today), [expenses]);
  const lastMonthTotal = useMemo(() => getMonthlyTotal(expenses, subMonths(today, 1)), [expenses]);

  const monthlyChange = lastMonthTotal > 0
    ? (((monthTotal - lastMonthTotal) / lastMonthTotal) * 100).toFixed(0)
    : 0;

  const dailyTotals = useMemo(() => getDailyTotalsForMonth(expenses, today), [expenses]);
  const weeklyData = useMemo(() => getLast7DaysSpending(expenses), [expenses]);
  const highestDay = useMemo(() => getHighestSpendingDay(expenses, today), [expenses]);

  const maxWeekly = Math.max(...weeklyData.map(d => d.amount), 1);

  return (
    <div className="pb-20 lg:pb-8 animate-fade-in">
      {/* Mobile Header — hidden on desktop (sidebar has logo) */}
      <div className="px-5 pt-4 pb-2 flex items-center justify-between lg:hidden">
        <button onClick={logout} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-muted transition-smooth">
          <LogOut className="w-4 h-4 text-text-secondary" />
        </button>
        <h1 className="text-lg font-bold text-text-primary">Expensio</h1>
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
          <span className="text-white text-xs font-bold">{initials}</span>
        </div>
      </div>

      {/* Desktop Header */}
      <div className="hidden lg:flex items-center justify-between px-8 pt-8 pb-2">
        <div>
          <p className="text-sm text-text-muted">Welcome back, {displayName}</p>
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-bold text-primary">{initials}</span>
          </div>
        </div>
      </div>

      {/* Summary Cards — side by side on desktop */}
      <div className="lg:px-8 lg:grid lg:grid-cols-3 lg:gap-4 lg:pt-4">
        {/* Today's summary */}
        <div className="px-5 pt-4 pb-2 lg:px-5 lg:py-5 lg:bg-white lg:rounded-2xl lg:border lg:border-border-light lg:shadow-sm">
          <p className="text-[10px] font-semibold tracking-[0.15em] text-text-secondary uppercase">
            Today's Expenditure
          </p>
          <h2 className="text-4xl lg:text-3xl font-bold text-text-primary mt-1">
            <span className="text-primary">{formatCurrency(todayTotal).split('.')[0]}</span>
            <span className="text-primary/50">.{formatCurrency(todayTotal).split('.')[1]}</span>
          </h2>
        </div>

        {/* Monthly summary */}
        <div className="px-5 pb-4 lg:px-5 lg:py-5 lg:bg-white lg:rounded-2xl lg:border lg:border-border-light lg:shadow-sm">
          <p className="text-[10px] font-semibold tracking-[0.15em] text-text-secondary uppercase">
            {format(today, 'MMMM')} Ledger
          </p>
          <h3 className="text-2xl lg:text-3xl font-bold text-text-primary mt-1">{formatCurrency(monthTotal)}</h3>
          <div className="flex items-center gap-1 mt-1">
            {Number(monthlyChange) <= 0 ? (
              <TrendingDown className="w-3.5 h-3.5 text-primary" />
            ) : (
              <TrendingUp className="w-3.5 h-3.5 text-danger" />
            )}
            <span className={`text-[10px] font-bold ${Number(monthlyChange) <= 0 ? 'text-primary' : 'text-danger'}`}>
              {Math.abs(monthlyChange)}% vs last month
            </span>
          </div>
        </div>

        {/* Peak Outflow — desktop card */}
        {highestDay && highestDay.amount > 0 ? (
          <div className="hidden lg:block px-5 py-5 bg-white rounded-2xl border border-border-light shadow-sm">
            <span className="inline-block text-[10px] font-bold tracking-wider uppercase text-primary bg-primary-lighter px-2.5 py-1 rounded-full mb-2">
              Peak Outflow
            </span>
            <p className="text-sm font-semibold text-text-primary">{highestDay.date}</p>
            <p className="text-2xl font-bold text-primary mt-1">{formatCurrency(highestDay.amount)}</p>
          </div>
        ) : (
          <div className="hidden lg:flex flex-col justify-center px-5 py-5 bg-white rounded-2xl border border-border-light shadow-sm">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-primary" />
              <p className="text-sm font-semibold text-text-primary">No peak data yet</p>
            </div>
            <p className="text-xs text-text-muted mt-1">Add expenses to see trends</p>
          </div>
        )}
      </div>

      {/* Charts Row — side by side on desktop */}
      <div className="lg:px-8 lg:grid lg:grid-cols-2 lg:gap-4 lg:pt-4">
        {/* Monthly Trajectory Chart */}
        <div className="mx-5 mb-4 lg:mx-0 bg-white rounded-2xl p-4 lg:p-5 shadow-sm border border-border-light">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h4 className="text-sm font-bold text-text-primary">Monthly Momentum</h4>
              <p className="text-[10px] text-text-muted">{format(today, 'MMMM')} Spending Pattern</p>
            </div>
            <div className="flex items-center gap-1 lg:hidden">
              {Number(monthlyChange) <= 0 ? (
                <TrendingDown className="w-3.5 h-3.5 text-primary" />
              ) : (
                <TrendingUp className="w-3.5 h-3.5 text-danger" />
              )}
              <span className={`text-[10px] font-bold ${Number(monthlyChange) <= 0 ? 'text-primary' : 'text-danger'}`}>
                {Math.abs(monthlyChange)}% vs Last Month
              </span>
            </div>
          </div>
          <div className="h-36 lg:h-52 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTotals}>
                <defs>
                  <linearGradient id="areaGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2E7D32" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2E7D32" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="shortDate"
                  tick={{ fontSize: 9, fill: '#9CA3AF' }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis hide />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#2E7D32"
                  strokeWidth={2}
                  fill="url(#areaGreen)"
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 2, fill: '#fff', stroke: '#2E7D32' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Pulse */}
        <div className="mx-5 mb-4 lg:mx-0 bg-white rounded-2xl p-4 lg:p-5 shadow-sm border border-border-light">
          <h4 className="text-sm font-bold text-text-primary mb-3">Weekly Pulse</h4>
          <div className="flex items-end justify-around h-28 lg:h-44 gap-1">
            {weeklyData.map((day, i) => {
              const height = maxWeekly > 0 ? (day.amount / maxWeekly) * 100 : 0;
              const isToday = i === weeklyData.length - 1;
              return (
                <div key={day.date} className="flex flex-col items-center gap-1.5 flex-1">
                  <div className="w-full flex justify-center">
                    <div
                      className={`w-8 lg:w-10 rounded-xl transition-smooth ${
                        isToday ? 'bg-primary' : 'bg-primary/20'
                      }`}
                      style={{ height: `${Math.max(height, 8)}%`, minHeight: '8px' }}
                      title={formatCurrency(day.amount)}
                    />
                  </div>
                  <span className={`text-[10px] lg:text-xs font-medium ${isToday ? 'text-primary' : 'text-text-muted'}`}>
                    {day.date}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Peak Outflow — mobile only */}
      {highestDay && highestDay.amount > 0 && (
        <div className="mx-5 mb-4 bg-white rounded-2xl p-4 shadow-sm border border-border-light lg:hidden">
          <span className="inline-block text-[10px] font-bold tracking-wider uppercase text-primary bg-primary-lighter px-2.5 py-1 rounded-full mb-2">
            Peak Outflow
          </span>
          <p className="text-lg font-bold text-text-primary">{highestDay.date}</p>
          <p className="text-xs text-text-muted mb-1">Transaction Peak:</p>
          <p className="text-2xl font-bold text-primary">{formatCurrency(highestDay.amount)}</p>
        </div>
      )}

      {/* Recent Activity */}
      <div className="mx-5 mb-4 lg:mx-8">
        <ExpenseList
          expenses={expenses}
          onDelete={onDeleteExpense}
          title="Recent Activity"
          showViewAll
          maxItems={5}
        />
      </div>
    </div>
  );
}
