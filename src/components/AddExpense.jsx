import { useState } from 'react';
import { format } from 'date-fns';
import { X, Check, UtensilsCrossed, Bus, ShoppingBag, HeartPulse, Gamepad2, Zap, Home, Grid2x2, CalendarDays, ChevronRight } from 'lucide-react';
import { CATEGORIES } from '../utils/helpers';

const iconMap = {
  UtensilsCrossed, Bus, ShoppingBag, HeartPulse, Gamepad2, Zap, Home, Grid2x2,
};

export default function AddExpense({ onSave, onClose }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleSave = () => {
    if (!amount || Number(amount) <= 0) return;
    onSave({
      amount: parseFloat(Number(amount).toFixed(2)),
      category,
      note: note.trim(),
      date,
    });
    // Reset
    setAmount('');
    setCategory('Food');
    setNote('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
  };

  const handleAmountChange = (e) => {
    const val = e.target.value;
    // Allow only numbers and one decimal point
    if (/^\d*\.?\d{0,2}$/.test(val) || val === '') {
      setAmount(val);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col animate-fade-in lg:items-center lg:justify-center lg:py-8">
      {/* Desktop: Card wrapper */}
      <div className="flex-1 flex flex-col lg:flex-none lg:w-full lg:max-w-xl lg:bg-white lg:rounded-2xl lg:shadow-lg lg:border lg:border-border-light lg:overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2 lg:px-6 lg:pt-5 lg:pb-4 lg:border-b lg:border-border-light">
          <button
            id="close-add-expense"
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-muted transition-smooth"
          >
            <X className="w-5 h-5 text-text-secondary" />
          </button>
          <h1 className="text-lg font-bold text-text-primary">
            <span className="lg:hidden">Expensio</span>
            <span className="hidden lg:inline">New Expense</span>
          </h1>
          <div className="w-10" />
        </div>

        {/* Amount Input */}
        <div className="flex-1 flex flex-col items-center px-6 pt-6 lg:pt-8">
          <p className="text-xs font-semibold tracking-[0.15em] text-text-secondary uppercase mb-4">
            Amount
          </p>
          <div className="flex items-baseline gap-2 mb-8">
            <span className="text-3xl font-light text-text-muted">₹</span>
            <input
              id="amount-input"
              type="number"
              inputMode="decimal"
              value={amount}
              onChange={handleAmountChange}
              placeholder="0.00"
              className="text-5xl font-light text-text-primary bg-transparent outline-none w-48 text-center placeholder:text-text-muted/40"
              autoFocus
            />
          </div>

          {/* Category Selection */}
          <p className="text-xs font-semibold tracking-[0.15em] text-text-secondary uppercase mb-4">
            Select Category
          </p>
          <div className="grid grid-cols-4 gap-4 mb-8 w-full max-w-xs lg:max-w-md lg:gap-5">
            {CATEGORIES.map((cat) => {
              const Icon = iconMap[cat.icon];
              const isSelected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  id={`category-${cat.id}`}
                  onClick={() => setCategory(cat.id)}
                  className="flex flex-col items-center gap-1.5 transition-smooth"
                >
                  <div
                    className={`w-12 h-12 lg:w-14 lg:h-14 rounded-full flex items-center justify-center transition-smooth ${
                      isSelected
                        ? 'bg-primary shadow-md shadow-primary/25'
                        : 'bg-surface-muted'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 lg:w-6 lg:h-6 transition-smooth ${
                        isSelected ? 'text-white' : 'text-text-secondary'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-xs font-medium transition-smooth ${
                      isSelected ? 'text-primary' : 'text-text-secondary'
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Date & Note — side by side on desktop */}
          <div className="w-full max-w-xs lg:max-w-md lg:grid lg:grid-cols-2 lg:gap-4">
            {/* Date */}
            <div className="mb-4 lg:mb-0">
              <div className="flex items-center justify-between px-1 lg:bg-surface-muted lg:rounded-xl lg:px-4 lg:py-3">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium text-text-primary">Date</span>
                </div>
                <div className="relative">
                  <button
                    id="date-toggle"
                    onClick={() => setShowDatePicker(!showDatePicker)}
                    className="flex items-center gap-1 text-sm font-medium text-primary"
                  >
                    {date === format(new Date(), 'yyyy-MM-dd') ? 'Today' : format(new Date(date + 'T00:00:00'), 'MMM dd')}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  {showDatePicker && (
                    <div className="absolute right-0 top-8 bg-white rounded-xl shadow-lg border border-border p-2 z-10 animate-scale-in">
                      <input
                        id="date-picker"
                        type="date"
                        value={date}
                        onChange={(e) => {
                          setDate(e.target.value);
                          setShowDatePicker(false);
                        }}
                        className="text-sm p-2 rounded-lg border border-border outline-none focus:border-primary"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Note */}
            <div className="mb-6 lg:mb-0">
              <textarea
                id="note-input"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a note (optional)..."
                rows={3}
                className="w-full bg-surface-muted rounded-2xl lg:rounded-xl p-4 text-sm text-text-primary placeholder:text-text-muted outline-none resize-none focus:ring-2 focus:ring-primary/20 transition-smooth"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="px-6 pb-8 lg:px-6 lg:py-5 lg:border-t lg:border-border-light lg:bg-surface/50">
          <button
            id="save-expense-btn"
            onClick={handleSave}
            disabled={!amount || Number(amount) <= 0}
            className={`w-full py-4 rounded-full text-white font-semibold text-base flex items-center justify-center gap-2 transition-smooth ${
              amount && Number(amount) > 0
                ? 'bg-primary hover:bg-primary-dark shadow-lg shadow-primary/30 active:scale-[0.98]'
                : 'bg-text-muted cursor-not-allowed'
            }`}
          >
            <Check className="w-5 h-5" />
            Save Expense
          </button>
        </div>
      </div>
    </div>
  );
}
