import { Home, Users, CalendarDays, PlusCircle, BarChart3, Wallet, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const tabs = [
  { id: 'dashboard', icon: Home, label: 'Dashboard' },
  { id: 'credit', icon: Users, label: 'Credit' },
  { id: 'calendar', icon: CalendarDays, label: 'Calendar' },
  { id: 'add', icon: PlusCircle, label: 'Add Expense' },
  { id: 'analytics', icon: BarChart3, label: 'Analytics' },
];

export default function Sidebar({ activeTab, onTabChange }) {
  const { user, logout } = useAuth();

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen bg-white border-r border-border-light fixed left-0 top-0 z-50">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-border-light">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-primary/20">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-text-primary leading-tight">Expensio</h1>
          <p className="text-[10px] font-semibold text-primary tracking-wider uppercase">Expense Tracker</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const isAdd = tab.id === 'add';

          if (isAdd) {
            return (
              <button
                key={tab.id}
                id={`sidebar-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className="flex items-center gap-3 px-4 py-3 mt-2 rounded-xl bg-primary text-white font-semibold text-sm shadow-lg shadow-primary/25 hover:bg-primary-dark transition-smooth active:scale-[0.98]"
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              id={`sidebar-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-smooth ${
                isActive
                  ? 'bg-primary-lighter text-primary'
                  : 'text-text-secondary hover:bg-surface-muted hover:text-text-primary'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.2 : 1.8} />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Footer — User info + Logout */}
      <div className="px-4 py-4 border-t border-border-light">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-primary">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-text-primary truncate">{displayName}</p>
            <p className="text-[10px] text-text-muted truncate">{user?.email}</p>
          </div>
        </div>
        <button
          id="sidebar-logout"
          onClick={logout}
          className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-text-secondary hover:bg-danger/10 hover:text-danger transition-smooth"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
