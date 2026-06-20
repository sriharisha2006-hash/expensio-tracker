import { useState, useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import {
  Users,
  Search,
  Plus,
  ArrowLeft,
  Trash2,
  CalendarDays,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  User,
  Check,
  X,
  PlusCircle
} from 'lucide-react';
import { formatCurrency } from '../utils/helpers';

export default function CreditView({ credits, onAddCredit, onDeleteCredit }) {
  const [view, setView] = useState('list'); // 'list' | 'person-details' | 'add'
  const [selectedPersonName, setSelectedPersonName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [personName, setPersonName] = useState('');
  const [type, setType] = useState('gave'); // 'gave' (lent/receivable) | 'got' (borrowed/payable)
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [prevView, setPrevView] = useState('list');

  // Process data: group by person name
  const peopleBalances = useMemo(() => {
    const balances = {};
    credits.forEach((c) => {
      const name = c.personName.trim();
      if (!balances[name]) {
        balances[name] = {
          name,
          netAmount: 0, // Positive: others owe me, Negative: I owe others
          transactions: [],
        };
      }
      const amt = Number(c.amount) || 0;
      if (c.type === 'gave') {
        balances[name].netAmount += amt;
      } else {
        balances[name].netAmount -= amt;
      }
      balances[name].transactions.push(c);
    });

    // Sort transactions by date desc
    Object.values(balances).forEach((p) => {
      p.transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    });

    return balances;
  }, [credits]);

  // Aggregate stats
  const stats = useMemo(() => {
    let totalGave = 0;
    let totalGot = 0;
    Object.values(peopleBalances).forEach((p) => {
      if (p.netAmount > 0) {
        totalGave += p.netAmount;
      } else if (p.netAmount < 0) {
        totalGot += Math.abs(p.netAmount);
      }
    });
    return {
      totalGave,
      totalGot,
      netBalance: totalGave - totalGot,
    };
  }, [peopleBalances]);

  // Filtered list of people for the search query
  const filteredPeople = useMemo(() => {
    return Object.values(peopleBalances)
      .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [peopleBalances, searchQuery]);

  // Active person for 'person-details' view
  const activePerson = useMemo(() => {
    return peopleBalances[selectedPersonName] || { name: selectedPersonName, netAmount: 0, transactions: [] };
  }, [peopleBalances, selectedPersonName]);

  const handleOpenAdd = (defaultType = 'gave', prefilledName = '') => {
    setPrevView(view);
    setPersonName(prefilledName);
    setType(defaultType);
    setAmount('');
    setNote('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setView('add');
  };

  const handleSave = async () => {
    if (!personName.trim() || !amount || Number(amount) <= 0) return;

    await onAddCredit({
      personName: personName.trim(),
      type,
      amount: parseFloat(Number(amount).toFixed(2)),
      note: note.trim(),
      date,
    });

    // Determine where to navigate back
    if (prevView === 'person-details') {
      setSelectedPersonName(personName.trim());
      setView('person-details');
    } else {
      setView('list');
    }
  };

  const handleDelete = async (id) => {
    await onDeleteCredit(id);
  };

  const handleAmountChange = (e) => {
    const val = e.target.value;
    if (/^\d*\.?\d{0,2}$/.test(val) || val === '') {
      setAmount(val);
    }
  };

  // Helper for rendering initials
  const getInitials = (name) => {
    return name.trim().slice(0, 2).toUpperCase();
  };

  return (
    <div className="pb-20 lg:pb-8 animate-fade-in">
      {/* ==================== 1. LIST VIEW ==================== */}
      {view === 'list' && (
        <div>
          {/* Header */}
          <div className="px-5 pt-4 pb-2 flex items-center justify-between lg:px-8 lg:pt-8 lg:pb-2">
            <div>
              <p className="text-sm text-text-muted">Manage borrow & lend</p>
              <h1 className="text-2xl font-bold text-text-primary">Credit Ledger</h1>
            </div>
            <button
              onClick={() => handleOpenAdd('gave')}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-primary text-white font-semibold text-xs shadow-md shadow-primary/20 hover:bg-primary-dark transition-smooth active:scale-95"
            >
              <Plus className="w-4 h-4" />
              New Entry
            </button>
          </div>

          {/* Aggregated Stats Cards */}
          <div className="px-5 py-2 lg:px-8 lg:grid lg:grid-cols-3 lg:gap-4 lg:pt-4">
            <div className="grid grid-cols-2 gap-3 mb-4 lg:mb-0 lg:col-span-2">
              {/* You Gave */}
              <div className="bg-white rounded-2xl p-4 border border-border-light shadow-sm">
                <div className="flex items-center gap-1.5 mb-1">
                  <TrendingUp className="w-3.5 h-3.5 text-primary" />
                  <span className="text-[10px] font-semibold tracking-wider text-text-secondary uppercase">
                    You Gave (Lent)
                  </span>
                </div>
                <p className="text-xl font-bold text-primary">{formatCurrency(stats.totalGave)}</p>
              </div>

              {/* You Got */}
              <div className="bg-white rounded-2xl p-4 border border-border-light shadow-sm">
                <div className="flex items-center gap-1.5 mb-1">
                  <TrendingDown className="w-3.5 h-3.5 text-danger" />
                  <span className="text-[10px] font-semibold tracking-wider text-text-secondary uppercase">
                    You Got (Borrowed)
                  </span>
                </div>
                <p className="text-xl font-bold text-danger">{formatCurrency(stats.totalGot)}</p>
              </div>
            </div>

            {/* Net Status card */}
            <div className="bg-white rounded-2xl p-4 border border-border-light shadow-sm flex flex-col justify-center">
              <span className="text-[10px] font-semibold tracking-wider text-text-muted uppercase mb-1">
                Net Status
              </span>
              <p className={`text-2xl font-black ${stats.netBalance >= 0 ? 'text-primary' : 'text-danger'}`}>
                {stats.netBalance >= 0 ? 'Receivable: ' : 'Payable: '}
                {formatCurrency(Math.abs(stats.netBalance))}
              </p>
            </div>
          </div>

          {/* Search bar */}
          <div className="px-5 mb-4 lg:px-8 lg:mt-4">
            <div className="relative flex items-center bg-white rounded-2xl border border-border-light px-4 py-3 shadow-sm">
              <Search className="w-4 h-4 text-text-muted mr-3 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search person..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-sm text-text-primary placeholder:text-text-muted outline-none bg-transparent"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-text-muted hover:text-text-primary">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* People List */}
          <div className="px-5 lg:px-8">
            <h3 className="text-sm font-bold text-text-primary mb-3">Accounts</h3>
            {filteredPeople.length === 0 ? (
              <div className="bg-white rounded-2xl border border-border-light p-8 text-center shadow-sm">
                <Users className="w-8 h-8 text-text-muted/60 mx-auto mb-2" />
                <p className="text-text-muted text-sm font-medium">No accounts found</p>
                <p className="text-xs text-text-muted/70 mt-1">Tap 'New Entry' to add credits or debts.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 lg:grid lg:grid-cols-2 lg:gap-4">
                {filteredPeople.map((person) => {
                  const isReceivable = person.netAmount > 0;
                  const isZero = person.netAmount === 0;

                  return (
                    <div
                      key={person.name}
                      onClick={() => {
                        setSelectedPersonName(person.name);
                        setView('person-details');
                      }}
                      className="flex items-center gap-3.5 bg-white border border-border-light rounded-2xl p-4 card-hover cursor-pointer"
                    >
                      {/* Initials avatar */}
                      <div
                        className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                          isZero
                            ? 'bg-surface-muted text-text-secondary'
                            : isReceivable
                            ? 'bg-primary-lighter text-primary'
                            : 'bg-danger/10 text-danger'
                        }`}
                      >
                        {getInitials(person.name)}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-text-primary truncate">{person.name}</p>
                        <p className="text-xs text-text-muted">
                          {isZero
                            ? 'Settled up'
                            : isReceivable
                            ? 'Owes you'
                            : 'You owe them'}
                        </p>
                      </div>

                      {/* Balance amount */}
                      <div className="text-right">
                        <p
                          className={`text-sm font-extrabold ${
                            isZero ? 'text-text-secondary' : isReceivable ? 'text-primary' : 'text-danger'
                          }`}
                        >
                          {isZero ? 'Settled' : formatCurrency(Math.abs(person.netAmount))}
                        </p>
                        <p className="text-[10px] text-text-muted mt-0.5">
                          {person.transactions.length} {person.transactions.length === 1 ? 'entry' : 'entries'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 2. PERSON DETAILS VIEW ==================== */}
      {view === 'person-details' && (
        <div className="px-5 pt-4 lg:px-8 lg:pt-8 animate-fade-in">
          {/* Back & Title */}
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => setView('list')}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-border-light hover:bg-surface-muted transition-smooth shadow-sm"
            >
              <ArrowLeft className="w-5 h-5 text-text-secondary" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-text-primary">{activePerson.name}</h1>
              <p className="text-xs text-text-muted">Transaction History</p>
            </div>
          </div>

          {/* Account Balance Summary Card */}
          <div className="bg-white rounded-2xl border border-border-light p-5 mb-6 shadow-sm text-center">
            <p className="text-xs font-semibold tracking-wider text-text-secondary uppercase mb-1">
              Net Balance
            </p>
            <h2
              className={`text-3xl font-black ${
                activePerson.netAmount === 0
                  ? 'text-text-secondary'
                  : activePerson.netAmount > 0
                  ? 'text-primary'
                  : 'text-danger'
              }`}
            >
              {activePerson.netAmount === 0
                ? 'Settled Up'
                : activePerson.netAmount > 0
                ? `Owes You ${formatCurrency(activePerson.netAmount)}`
                : `You Owe ${formatCurrency(Math.abs(activePerson.netAmount))}`}
            </h2>

            {/* Quick Action buttons */}
            <div className="grid grid-cols-2 gap-3 mt-5">
              <button
                onClick={() => handleOpenAdd('gave', activePerson.name)}
                className="py-3 rounded-xl bg-primary text-white font-bold text-xs shadow-md shadow-primary/10 hover:bg-primary-dark transition-smooth active:scale-95 flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                You Gave
              </button>
              <button
                onClick={() => handleOpenAdd('got', activePerson.name)}
                className="py-3 rounded-xl bg-danger text-white font-bold text-xs shadow-md shadow-danger/10 hover:bg-danger-dark transition-smooth active:scale-95 flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                You Got
              </button>
            </div>
          </div>

          {/* Transactions List */}
          <div>
            <h3 className="text-sm font-bold text-text-primary mb-3">Ledger Entries</h3>
            {activePerson.transactions.length === 0 ? (
              <div className="bg-white rounded-2xl border border-border-light p-8 text-center text-text-muted text-sm">
                No ledger entries for this person yet.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {activePerson.transactions.map((t, idx) => {
                  const entryDate = parseISO(t.date);
                  const isGave = t.type === 'gave';

                  return (
                    <div
                      key={t.id}
                      className="group flex items-center gap-3 bg-white border border-border-light rounded-2xl p-4 card-hover"
                      style={{ animationDelay: `${idx * 40}ms` }}
                    >
                      {/* Gave/Got indicator */}
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          isGave ? 'bg-primary/10' : 'bg-danger/10'
                        }`}
                      >
                        {isGave ? (
                          <TrendingUp className="w-4 h-4 text-primary" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-danger" />
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary truncate">
                          {t.note || (isGave ? 'Lent cash' : 'Borrowed cash')}
                        </p>
                        <p className="text-xs text-text-muted">
                          {format(entryDate, 'dd MMM yyyy')}
                        </p>
                      </div>

                      {/* Amount and delete */}
                      <div className="flex items-center gap-3">
                        <span className={`text-sm font-bold ${isGave ? 'text-primary' : 'text-danger'}`}>
                          {isGave ? '+' : '-'}{formatCurrency(t.amount)}
                        </span>
                        <button
                          onClick={() => handleDelete(t.id)}
                          className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-danger/10 transition-smooth opacity-60 lg:opacity-0 lg:group-hover:opacity-100"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-danger" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 3. ADD TRANSACTION VIEW ==================== */}
      {view === 'add' && (
        <div className="min-h-[85vh] bg-surface flex flex-col animate-fade-in lg:items-center lg:justify-center lg:py-6">
          <div className="flex-1 flex flex-col w-full lg:max-w-xl lg:bg-white lg:rounded-2xl lg:shadow-lg lg:border lg:border-border-light lg:overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-4 pb-2 lg:px-6 lg:pt-5 lg:pb-4 lg:border-b lg:border-border-light">
              <button
                onClick={() => setView(prevView)}
                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-muted transition-smooth"
              >
                <X className="w-5 h-5 text-text-secondary" />
              </button>
              <h1 className="text-lg font-bold text-text-primary">
                <span>New Credit Entry</span>
              </h1>
              <div className="w-10" />
            </div>

            {/* Main Form content */}
            <div className="flex-1 flex flex-col items-center px-6 pt-5">
              {/* Type Switcher tabs */}
              <div className="flex bg-surface-muted rounded-xl p-1 w-full max-w-xs mb-6 border border-border-light">
                <button
                  type="button"
                  onClick={() => setType('gave')}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-smooth text-center ${
                    type === 'gave'
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  You Gave (Lent)
                </button>
                <button
                  type="button"
                  onClick={() => setType('got')}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-smooth text-center ${
                    type === 'got'
                      ? 'bg-danger text-white shadow-sm'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  You Got (Borrowed)
                </button>
              </div>

              {/* Amount input */}
              <p className="text-xs font-semibold tracking-wider text-text-secondary uppercase mb-2">
                Amount
              </p>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-3xl font-light text-text-muted">₹</span>
                <input
                  type="number"
                  inputMode="decimal"
                  value={amount}
                  onChange={handleAmountChange}
                  placeholder="0.00"
                  className="text-5xl font-light text-text-primary bg-transparent outline-none w-48 text-center placeholder:text-text-muted/40"
                  autoFocus
                />
              </div>

              {/* Form fields */}
              <div className="w-full max-w-md flex flex-col gap-4">
                {/* Person Name */}
                <div>
                  <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5 px-1">
                    Person Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter name..."
                    value={personName}
                    onChange={(e) => setPersonName(e.target.value)}
                    className="w-full bg-surface-muted rounded-xl border border-border-light p-3.5 text-sm text-text-primary outline-none focus:ring-2 focus:ring-primary/10 disabled:opacity-75 transition-smooth font-medium"
                  />
                </div>

                {/* Date and Note */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Date picker */}
                  <div>
                    <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5 px-1">
                      Date
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowDatePicker(!showDatePicker)}
                        className="w-full flex items-center justify-between bg-surface-muted rounded-xl border border-border-light p-3.5 text-sm text-text-primary font-medium"
                      >
                        <span className="flex items-center gap-2">
                          <CalendarDays className="w-4 h-4 text-primary" />
                          {date === format(new Date(), 'yyyy-MM-dd')
                            ? 'Today'
                            : format(new Date(date + 'T00:00:00'), 'dd MMM yyyy')}
                        </span>
                        <ChevronRight className="w-4 h-4 text-text-muted" />
                      </button>
                      {showDatePicker && (
                        <div className="absolute right-0 top-12 bg-white rounded-xl shadow-lg border border-border p-2 z-15 animate-scale-in">
                          <input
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

                  {/* Note */}
                  <div>
                    <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5 px-1">
                      Note / Remark (Optional)
                    </label>
                    <textarea
                      placeholder="Add description..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={2}
                      className="w-full bg-surface-muted rounded-xl border border-border-light p-3.5 text-sm text-text-primary outline-none resize-none focus:ring-2 focus:ring-primary/10 transition-smooth"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="px-6 pb-6 pt-4 lg:px-6 lg:py-5 lg:border-t lg:border-border-light lg:bg-surface/50 mt-auto">
              <button
                onClick={handleSave}
                disabled={!personName.trim() || !amount || Number(amount) <= 0}
                className={`w-full py-4 rounded-full text-white font-semibold text-base flex items-center justify-center gap-2 transition-smooth ${
                  personName.trim() && amount && Number(amount) > 0
                    ? 'bg-primary hover:bg-primary-dark shadow-lg shadow-primary/30 active:scale-[0.98]'
                    : 'bg-text-muted cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                Save Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
