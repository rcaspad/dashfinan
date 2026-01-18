import { useEffect } from 'react';
import { supabase } from './lib/supabase';
import { useAuthStore } from './store/authStore';
import { Auth } from './components/Auth';
import { TransactionForm } from './components/TransactionForm';
import { TransactionsList } from './components/TransactionsList';
import { QueryClient, QueryClientProvider, useQueryClient, useQuery } from '@tanstack/react-query';
import { LogOut, LayoutDashboard, History, Leaf } from 'lucide-react';

const queryClient = new QueryClient();

import { Garden } from './components/Garden';
import { Footprint } from './components/Footprint';
import { Cycles } from './components/Cycles';
import { HouseholdManager } from './components/HouseholdManager';
import { Budgets } from './components/Budgets';
import { ReportExport } from './components/ReportExport';
import { CycleNotification } from './components/CycleNotification';
import { ThemeToggle } from './components/ThemeToggle';
import { useThemeStore } from './store/themeStore';

function Dashboard() {
  const { user, signOut } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: transactions } = useQuery({
    queryKey: ['transactions', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from('transactions').select('*');
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (user) {
      supabase.rpc('process_due_subscriptions').then(() => {
        queryClient.invalidateQueries({ queryKey: ['transactions'] });
        queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      });
    }
  }, [user, queryClient]);

  const balance = transactions?.reduce((acc, t) => {
    return t.type === 'income' ? acc + Number(t.amount) : acc - Number(t.amount);
  }, 0) || 0;

  const expenses = transactions?.filter(t => t.type === 'expense').reduce((acc, t) => acc + Number(t.amount), 0) || 0;

  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-[var(--app-text)] flex transition-colors duration-700 relative overflow-hidden">
      {/* Decorative Watercolor Blobs */}
      <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-nature-400/5 dark:bg-nature-400/[0.03] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[35%] h-[35%] bg-earth-ocre/5 dark:bg-earth-ocre/[0.02] rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[25%] h-[25%] bg-earth-blue/5 dark:bg-earth-blue/[0.02] rounded-full blur-[80px] pointer-events-none" />

      <CycleNotification />

      {/* Sidebar - Desktop */}
      <aside className="w-72 border-r border-nature-900/10 dark:border-nature-900/20 p-8 hidden lg:flex flex-col relative z-20 backdrop-blur-sm bg-white/10 dark:bg-black/5">
        <div className="flex items-center justify-between gap-2 mb-12">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-nature-400 rounded-2xl flex items-center justify-center transform rotate-3 shadow-lg shadow-nature-400/20">
              <Leaf size={22} className="text-nature-50" />
            </div>
            <span className="text-2xl font-serif font-bold tracking-tight text-nature-600 dark:text-nature-400">dashfinan</span>
          </div>
          <ThemeToggle />
        </div>

        <nav className="space-y-2 flex-1">
          <button className="w-full flex items-center gap-3 px-4 py-3 bg-nature-400/10 text-nature-600 dark:text-nature-300 rounded-2xl border border-nature-400/20 transition-all hover:bg-nature-400/20">
            <LayoutDashboard size={18} />
            <span className="font-medium">Panel Principal</span>
          </button>
        </nav>

        <div className="pt-6 border-t border-nature-900/10 dark:border-nature-900/30">
          <div className="flex items-center gap-3 px-4 py-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-nature-100 dark:bg-nature-900 border border-nature-200 dark:border-nature-800 flex items-center justify-center text-nature-600 dark:text-nature-400 font-bold text-sm">
              {user?.email?.[0].toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate text-nature-800 dark:text-nature-200">{user?.user_metadata.full_name || 'Usuario'}</p>
              <p className="text-[10px] text-nature-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-500/60 hover:text-red-400 hover:bg-red-500/5 rounded-2xl transition-all"
          >
            <LogOut size={18} />
            <span className="font-medium">Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 lg:p-16 overflow-y-auto relative z-10" id="dashboard-main-content">
        <div className="max-w-5xl mx-auto">
          <header className="flex justify-between items-end mb-16 px-4">
            <div>
              <p className="text-nature-400 text-[10px] uppercase font-bold tracking-[0.2em] mb-2 font-serif">Ritmos de abundancia • Hoy</p>
              <h2 className="text-7xl font-serif font-bold tracking-tight text-nature-600 dark:text-nature-200 italic">${balance.toLocaleString()}</h2>
            </div>
            <div className="flex flex-col items-end gap-4">
              <ReportExport />
              <div className="text-right hidden sm:block bg-nature-900/5 dark:bg-white/5 px-4 py-2 rounded-2xl border border-nature-900/5 dark:border-white/5">
                <p className="text-nature-400 text-[10px] uppercase font-bold tracking-widest mb-1">Gasto Mensual</p>
                <p className="text-2xl font-serif font-bold text-earth-red/80">-${expenses.toLocaleString()}</p>
              </div>
            </div>
          </header>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-16">
            <div className="lg:col-span-7 space-y-10">
              <div className="px-4">
                <h3 className="text-3xl font-serif font-bold mb-8 flex items-center gap-3 text-nature-700 dark:text-nature-300">
                  <History size={24} className="text-nature-400" />
                  Ritmo Reciente
                </h3>
                <TransactionsList />
              </div>

              <Budgets />

              <HouseholdManager />

              <div className="bg-gradient-to-br from-nature-400/10 via-transparent to-nature-400/5 border border-nature-400/10 p-12 rounded-[4rem] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-nature-400/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000" />
                <h3 className="text-2xl font-serif font-medium mb-2 italic text-nature-500 dark:text-nature-400 text-center relative z-10">
                  "El dinero es una herramienta, no el fin."
                </h3>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-10">
              <Footprint />
              <Cycles />
              <Garden />
            </div>
          </section>
        </div>
      </main>
      <TransactionForm onSuccess={() => queryClient.invalidateQueries({ queryKey: ['transactions'] })} />
    </div>
  );
}




function App() {
  const { user, setUser, loading } = useAuthStore();
  const { isDarkMode } = useThemeStore();

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [setUser]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-nature-50"><div className="w-16 h-16 border-4 border-nature-200 border-t-nature-400 rounded-full animate-spin"></div></div>;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className={`min-h-screen transition-colors duration-500 font-sans selection:bg-nature-200/30 ${isDarkMode ? 'dark bg-nature-950 text-nature-100' : 'bg-nature-50 text-nature-900'}`}>
        {user ? <Dashboard /> : <Auth />}
      </div>
    </QueryClientProvider>
  );
}

export default App;
