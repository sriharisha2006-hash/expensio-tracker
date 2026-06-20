import { useState, useMemo } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  parseISO,
  isToday,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Menu, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getDatesWithExpenses, getExpensesForDate, getDailyTotal, formatCurrency } from '../utils/helpers';
import ExpenseList from './ExpenseList';

export default function CalendarView({ expenses, onDeleteExpense }) {
  const { user, logout } = useAuth();
  const initials = (user?.displayName || user?.email?.split('@')[0] || 'U').slice(0, 2).toUpperCase();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const datesWithExpenses = useMemo(
    () => getDatesWithExpenses(expenses, currentMonth),
    [expenses, currentMonth]
  );

  const selectedExpenses = useMemo(
    () => getExpensesForDate(expenses, selectedDate),
    [expenses, selectedDate]
  );

  const selectedTotal = useMemo(
    () => getDailyTotal(expenses, selectedDate),
    [expenses, selectedDate]
  );

  // Build calendar grid
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentMonth]);

  const weekDays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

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
          <p className="text-sm text-text-muted">Transaction History</p>
          <h1 className="text-2xl font-bold text-text-primary">Calendar</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-bold text-primary">{initials}</span>
          </div>
        </div>
      </div>

      {/* Desktop: Calendar + Details side by side */}
      <div className="lg:px-8 lg:pt-4 lg:grid lg:grid-cols-5 lg:gap-6">
        {/* Calendar Section */}
        <div className="lg:col-span-3">
          {/* Month/Year — mobile only */}
          <div className="px-5 pt-3 pb-1 lg:hidden">
            <p className="text-[10px] font-semibold tracking-[0.15em] text-text-secondary uppercase">
              Transaction History
            </p>
            <h2 className="text-2xl font-bold text-text-primary mt-0.5">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
          </div>

          {/* Calendar Card */}
          <div className="lg:bg-white lg:rounded-2xl lg:p-5 lg:shadow-sm lg:border lg:border-border-light">
            {/* Month Navigation */}
            <div className="flex items-center justify-center lg:justify-between gap-4 py-3">
              <button
                id="cal-prev-month"
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-muted transition-smooth"
              >
                <ChevronLeft className="w-4 h-4 text-text-secondary" />
              </button>
              <div className="flex items-center gap-3">
                <h3 className="hidden lg:block text-lg font-bold text-text-primary">
                  {format(currentMonth, 'MMMM yyyy')}
                </h3>
                <button
                  id="cal-today"
                  onClick={() => {
                    setCurrentMonth(new Date());
                    setSelectedDate(new Date());
                  }}
                  className="px-4 py-1.5 text-xs font-medium border border-border rounded-full hover:bg-surface-muted transition-smooth"
                >
                  Today
                </button>
              </div>
              <button
                id="cal-next-month"
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-muted transition-smooth"
              >
                <ChevronRight className="w-4 h-4 text-text-secondary" />
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="mx-5 mb-4 lg:mx-0">
              {/* Week headers */}
              <div className="grid grid-cols-7 mb-2">
                {weekDays.map((day) => (
                  <div key={day} className="text-center text-[10px] lg:text-xs font-semibold text-text-muted py-1 lg:py-2">
                    {day}
                  </div>
                ))}
              </div>

              {/* Days */}
              <div className="grid grid-cols-7 gap-y-1">
                {calendarDays.map((day, i) => {
                  const dateStr = format(day, 'yyyy-MM-dd');
                  const hasExpense = datesWithExpenses.has(dateStr);
                  const isSelected = isSameDay(day, selectedDate);
                  const isCurrentMonth = isSameMonth(day, currentMonth);
                  const isTodayDate = isToday(day);

                  return (
                    <button
                      key={i}
                      id={`cal-day-${dateStr}`}
                      onClick={() => setSelectedDate(day)}
                      className={`relative flex flex-col items-center justify-center py-2 lg:py-3 rounded-full transition-smooth ${
                        !isCurrentMonth ? 'opacity-30' : ''
                      } ${
                        isSelected
                          ? 'bg-primary text-white shadow-md shadow-primary/25'
                          : isTodayDate
                          ? 'bg-primary/10 text-primary font-bold'
                          : 'hover:bg-surface-muted'
                      }`}
                    >
                      <span
                        className={`text-sm lg:text-base ${
                          isSelected ? 'font-bold text-white' : 'font-medium'
                        }`}
                      >
                        {format(day, 'd')}
                      </span>
                      {hasExpense && !isSelected && (
                        <div className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" />
                      )}
                      {hasExpense && isSelected && (
                        <div className="absolute bottom-1 w-1 h-1 rounded-full bg-white" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel — Date Details */}
        <div className="lg:col-span-2">
          {/* Selected Date Summary */}
          <div className="mx-5 mb-4 lg:mx-0 bg-white rounded-2xl p-4 lg:p-5 shadow-sm border border-border-light">
            <p className="text-sm lg:text-base font-semibold text-text-primary">
              {format(selectedDate, 'MMMM d')}
            </p>
            <p className="text-xs text-text-muted mb-2">
              {format(selectedDate, 'EEEE')} • {selectedExpenses.length} Transaction{selectedExpenses.length !== 1 ? 's' : ''}
            </p>
            <p className="text-[10px] font-semibold tracking-wider text-text-secondary uppercase mb-1">
              Total Spent
            </p>
            <p className="text-3xl lg:text-4xl font-bold text-text-primary">{formatCurrency(selectedTotal)}</p>
          </div>

          {/* Daily Details */}
          {selectedExpenses.length > 0 && (
            <div className="mx-5 mb-4 lg:mx-0">
              <ExpenseList
                expenses={selectedExpenses}
                onDelete={onDeleteExpense}
                title="Daily Details"
              />
            </div>
          )}

          {selectedExpenses.length === 0 && (
            <div className="mx-5 mb-4 lg:mx-0 bg-white rounded-2xl p-6 shadow-sm border border-border-light text-center">
              <p className="text-text-muted text-sm">No transactions for this date</p>
              <p className="text-text-muted/60 text-xs mt-1">Select a date with a green dot to view expenses</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
