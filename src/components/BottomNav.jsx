import { Home, Users, CalendarDays, PlusCircle, BarChart3 } from 'lucide-react';

const tabs = [
  { id: 'dashboard', icon: Home, label: 'Home' },
  { id: 'credit', icon: Users, label: 'Credit' },
  { id: 'add', icon: PlusCircle, label: 'Add' },
  { id: 'calendar', icon: CalendarDays, label: 'Calendar' },
  { id: 'analytics', icon: BarChart3, label: 'Analytics' },
];

export default function BottomNav({ activeTab, onTabChange }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-border-light z-50 lg:hidden">
      <div className="max-w-lg mx-auto flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const isAdd = tab.id === 'add';

          return (
            <button
              key={tab.id}
              id={`nav-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 px-4 py-2 transition-smooth ${
                isAdd
                  ? 'relative -mt-6'
                  : ''
              }`}
            >
              {isAdd ? (
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
                  <Icon className="w-6 h-6 text-white" />
                </div>
              ) : (
                <>
                  <Icon
                    className={`w-5 h-5 transition-smooth ${
                      isActive ? 'text-primary' : 'text-text-muted'
                    }`}
                    strokeWidth={isActive ? 2.5 : 1.8}
                  />
                  <span
                    className={`text-[10px] font-medium transition-smooth ${
                      isActive ? 'text-primary' : 'text-text-muted'
                    }`}
                  >
                    {tab.label}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
