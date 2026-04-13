import { format, parseISO } from 'date-fns';
import { UtensilsCrossed, Bus, ShoppingBag, HeartPulse, Gamepad2, Zap, Home, Grid2x2, Trash2 } from 'lucide-react';
import { formatCurrency, CATEGORY_COLORS } from '../utils/helpers';

const iconMap = {
  Food: UtensilsCrossed,
  Transport: Bus,
  Shopping: ShoppingBag,
  Health: HeartPulse,
  Leisure: Gamepad2,
  Utilities: Zap,
  Home: Home,
  Other: Grid2x2,
};

export default function ExpenseList({ expenses, onDelete, title = 'Recent Activity', showViewAll = false, maxItems }) {
  const displayExpenses = maxItems ? expenses.slice(0, maxItems) : expenses;

  if (displayExpenses.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-text-muted text-sm">No expenses yet</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base lg:text-lg font-bold text-text-primary">{title}</h3>
        {showViewAll && expenses.length > (maxItems || 0) && (
          <span className="text-xs font-medium text-primary cursor-pointer hover:underline">View Archive</span>
        )}
      </div>
      {/* Desktop: grid layout for expense cards */}
      <div className="flex flex-col gap-2 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-3">
        {displayExpenses.map((expense, index) => {
          const Icon = iconMap[expense.category] || Grid2x2;
          const bgColor = CATEGORY_COLORS[expense.category] || '#455A64';
          const expDate = parseISO(expense.date);

          return (
            <div
              key={expense.id}
              className="group flex items-center gap-3 bg-surface-muted lg:bg-white lg:border lg:border-border-light rounded-2xl p-3.5 lg:p-4 card-hover"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div
                className="w-10 h-10 lg:w-11 lg:h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: bgColor + '18' }}
              >
                <Icon className="w-4.5 h-4.5 lg:w-5 lg:h-5" style={{ color: bgColor }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-primary truncate">
                  {expense.note || expense.category}
                </p>
                <p className="text-xs text-text-muted">
                  {expense.category} • {format(expDate, 'hh:mm a')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-text-primary">
                  -{formatCurrency(expense.amount)}
                </span>
                {onDelete && (
                  <button
                    onClick={() => onDelete(expense.id)}
                    className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-danger/10 transition-smooth opacity-60 lg:opacity-0 lg:group-hover:opacity-100"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-danger" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
