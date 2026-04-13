import { useState, useCallback, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import AddExpense from './components/AddExpense';
import CalendarView from './components/CalendarView';
import Analytics from './components/Analytics';
import BottomNav from './components/BottomNav';
import Sidebar from './components/Sidebar';
import AuthPage from './components/AuthPage';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { subscribeToExpenses, addExpense, deleteExpense } from './utils/storage';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [expenses, setExpenses] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Subscribe to real-time Firestore updates when user is logged in
  useEffect(() => {
    if (!user) {
      setExpenses([]);
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    const unsubscribe = subscribeToExpenses(user.uid, (data) => {
      setExpenses(data);
      setDataLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleAddExpense = useCallback(async (expenseData) => {
    if (!user) return;
    await addExpense(user.uid, expenseData);
    setActiveTab('dashboard');
  }, [user]);

  const handleDeleteExpense = useCallback(async (id) => {
    if (!user) return;
    await deleteExpense(user.uid, id);
  }, [user]);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
  }, []);

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-text-muted font-medium">Loading Expensio...</p>
        </div>
      </div>
    );
  }

  // Show auth page if not logged in
  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="min-h-screen bg-surface">
      {/* Desktop Sidebar */}
      <Sidebar activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Main Content Area */}
      <div className="lg:ml-64">
        <div className="max-w-lg mx-auto lg:max-w-none lg:mx-0">
          <main className="relative">
            {dataLoading ? (
              <div className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
                  <p className="text-sm text-text-muted">Loading expenses...</p>
                </div>
              </div>
            ) : (
              <>
                {activeTab === 'dashboard' && (
                  <Dashboard expenses={expenses} onDeleteExpense={handleDeleteExpense} />
                )}
                {activeTab === 'calendar' && (
                  <CalendarView expenses={expenses} onDeleteExpense={handleDeleteExpense} />
                )}
                {activeTab === 'add' && (
                  <AddExpense
                    onSave={handleAddExpense}
                    onClose={() => setActiveTab('dashboard')}
                  />
                )}
                {activeTab === 'analytics' && (
                  <Analytics expenses={expenses} />
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Bottom Navigation — mobile only */}
      {activeTab !== 'add' && (
        <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
