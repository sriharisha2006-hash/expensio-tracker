import { useState, useMemo } from 'react';
import { format, addMonths, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Menu, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  AreaChart, Area, XAxis, YAxis,
  BarChart, Bar,
} from 'recharts';
import {
  groupByCategory,
  getMonthlyTotal,
  getMonthlyTrend,
  getLast7DaysSpending,
  formatCurrency,
  CATEGORY_COLORS,
} from '../utils/helpers';

const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white px-3 py-2 rounded-lg shadow-lg border border-border text-xs">
        <p className="font-semibold">{payload[0].name}</p>
        <p className="text-primary font-bold">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white px-3 py-2 rounded-lg shadow-lg border border-border text-xs">
        <p className="font-medium">{payload[0].payload.month || payload[0].payload.fullMonth || payload[0].payload.date}</p>
        <p className="text-primary font-bold">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

export default function Analytics({ expenses }) {
  const { user, logout } = useAuth();
  const initials = (user?.displayName || user?.email?.split('@')[0] || 'U').slice(0, 2).toUpperCase();
  const [selectedMonth, setSelectedMonth] = useState(new Date());

  const monthExpenses = useMemo(() => {
    return expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === selectedMonth.getMonth() && d.getFullYear() === selectedMonth.getFullYear();
    });
  }, [expenses, selectedMonth]);

  const monthTotal = useMemo(() => getMonthlyTotal(expenses, selectedMonth), [expenses, selectedMonth]);

  const categoryData = useMemo(() => {
    const grouped = groupByCategory(monthExpenses);
    return Object.entries(grouped)
      .map(([name, value]) => ({
        name,
        value,
        color: CATEGORY_COLORS[name] || '#455A64',
      }))
      .sort((a, b) => b.value - a.value);
  }, [monthExpenses]);

  const trendData = useMemo(() => getMonthlyTrend(expenses), [expenses]);
  const weeklyData = useMemo(() => getLast7DaysSpending(expenses), [expenses]);

  // Top category
  const topCategory = categoryData.length > 0 ? categoryData[0] : null;

  return (
    <div className="pb-20 lg:pb-8 animate-fade-in">
      {/* Mobile Header */}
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
          <p className="text-sm text-text-muted">Spending Insights</p>
          <h1 className="text-2xl font-bold text-text-primary">Analytics</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-bold text-primary">{initials}</span>
          </div>
        </div>
      </div>

      {/* Month Selector */}
      <div className="px-5 pt-3 pb-2 lg:px-8 lg:pt-4">
        <p className="text-[10px] font-semibold tracking-[0.15em] text-text-secondary uppercase">
          Monthly Outflow
        </p>
        <div className="flex items-center justify-between mt-1">
          <h2 className="text-3xl font-bold text-primary">{formatCurrency(monthTotal)}</h2>
          <div className="flex items-center gap-2">
            <button
              id="analytics-prev-month"
              onClick={() => setSelectedMonth(subMonths(selectedMonth, 1))}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-muted transition-smooth"
            >
              <ChevronLeft className="w-4 h-4 text-text-secondary" />
            </button>
            <span className="text-sm font-medium text-text-primary min-w-[80px] text-center">
              {format(selectedMonth, 'MMM yyyy')}
            </span>
            <button
              id="analytics-next-month"
              onClick={() => setSelectedMonth(addMonths(selectedMonth, 1))}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-muted transition-smooth"
            >
              <ChevronRight className="w-4 h-4 text-text-secondary" />
            </button>
          </div>
        </div>
      </div>

      {/* Charts Grid — 2x2 on desktop */}
      <div className="lg:px-8 lg:pt-4 lg:grid lg:grid-cols-2 lg:gap-4">
        {/* Category Pie Chart */}
        <div className="mx-5 mb-4 lg:mx-0 bg-white rounded-2xl p-4 lg:p-5 shadow-sm border border-border-light">
          <h4 className="text-sm font-bold text-text-primary mb-1">Categories</h4>
          <p className="text-[10px] text-text-muted mb-3">Top Expense Channels</p>

          {categoryData.length > 0 ? (
            <>
              <div className="h-52 lg:h-56 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {categoryData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center label */}
                {topCategory && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <p className="text-lg font-bold text-text-primary">{formatCurrency(topCategory.value)}</p>
                    <p className="text-[10px] text-text-muted uppercase tracking-wider">{topCategory.name}</p>
                  </div>
                )}
              </div>

              {/* Category Legend */}
              <div className="flex flex-col gap-2 mt-2">
                {categoryData.map((cat) => (
                  <div key={cat.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                      <span className="text-xs font-medium text-text-primary">{cat.name}</span>
                    </div>
                    <span className="text-xs font-semibold text-text-secondary">
                      {monthTotal > 0 ? ((cat.value / monthTotal) * 100).toFixed(0) : 0}%
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-52 flex items-center justify-center">
              <p className="text-text-muted text-sm">No expenses this month</p>
            </div>
          )}
        </div>

        {/* Weekly Comparison Bar */}
        <div className="mx-5 mb-4 lg:mx-0 bg-white rounded-2xl p-4 lg:p-5 shadow-sm border border-border-light">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="text-sm font-bold text-text-primary">Weekly Comparison</h4>
              <p className="text-[10px] text-text-muted">Aggregated Momentum</p>
            </div>
            <span className="text-[10px] font-medium text-primary bg-primary-lighter px-2 py-0.5 rounded-full">
              This Week
            </span>
          </div>
          <div className="h-36 lg:h-64 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} barCategoryGap="25%">
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: '#9CA3AF' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                  {weeklyData.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={i === weeklyData.length - 1 ? '#2E7D32' : '#2E7D3233'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Trend Line — full width on desktop */}
        <div className="mx-5 mb-4 lg:mx-0 lg:col-span-2 bg-white rounded-2xl p-4 lg:p-5 shadow-sm border border-border-light">
          <h4 className="text-sm font-bold text-text-primary mb-1">Monthly Trend</h4>
          <p className="text-[10px] text-text-muted mb-3">Last 6 months</p>
          <div className="h-36 lg:h-48 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="trendGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2E7D32" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2E7D32" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 10, fill: '#9CA3AF' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#2E7D32"
                  strokeWidth={2}
                  fill="url(#trendGreen)"
                  dot={{ r: 3, fill: '#2E7D32', strokeWidth: 0 }}
                  activeDot={{ r: 5, strokeWidth: 2, fill: '#fff', stroke: '#2E7D32' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
