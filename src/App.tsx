import { useEffect, useState, useCallback } from 'react';
import { LayoutDashboard, FilePlus2, Library, Menu, X } from 'lucide-react';
import { ThemeProvider } from './components/ThemeProvider';
import { Logo } from './components/Logo';
import { ThemeToggle } from './components/ThemeToggle';
import { Dashboard } from './views/Dashboard';
import { NewCase } from './views/NewCase';
import { CaseWorkspace } from './views/CaseWorkspace';
import { Templates } from './views/Templates';
import { supabase } from './lib/supabase';
import type { Case } from './lib/types';

type View = 'dashboard' | 'new' | 'templates';

function App() {
  const [view, setView] = useState<View>('dashboard');
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadCases = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('cases')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Failed to load cases', error);
    }
    setCases((data as Case[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadCases();
  }, [loadCases]);

  const openCase = (id: string) => {
    setActiveCaseId(id);
    setSidebarOpen(false);
  };

  const activeCase = cases.find((c) => c.id === activeCaseId) ?? null;

  const navItems: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'new', label: 'New Case', icon: FilePlus2 },
    { id: 'templates', label: 'Legal Templates', icon: Library },
  ];

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5">
        <Logo />
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = view === item.id && !activeCaseId;
          return (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id);
                setActiveCaseId(null);
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-olive-100 text-olive-800 dark:bg-olive-900/60 dark:text-olive-100'
                  : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800'
              }`}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="border-t border-neutral-200 p-4 dark:border-neutral-800">
        <div className="rounded-lg bg-olive-50 p-3 text-xs text-olive-800 dark:bg-olive-950/50 dark:text-olive-200">
          <p className="font-medium">EasyLaw Prototype</p>
          <p className="mt-1 text-olive-700/80 dark:text-olive-300/70">
            AI-assisted contract drafting for legal professionals.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <ThemeProvider>
      <div className="flex min-h-screen bg-neutral-50 dark:bg-neutral-950">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 lg:block">
          {sidebar}
        </aside>

        {/* Mobile sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-neutral-950/50" onClick={() => setSidebarOpen(false)} />
            <aside className="absolute left-0 top-0 h-full w-64 border-r border-neutral-200 bg-white animate-slide-down dark:border-neutral-800 dark:bg-neutral-900">
              {sidebar}
            </aside>
          </div>
        )}

        <div className="flex flex-1 flex-col min-w-0">
          {/* Top bar */}
          <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-neutral-200 bg-white/80 px-4 py-3 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/80 lg:px-6">
            <button
              onClick={() => setSidebarOpen(true)}
              className="btn-ghost rounded-lg p-2 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            {activeCase ? (
              <button
                onClick={() => setActiveCaseId(null)}
                className="btn-ghost btn-sm"
              >
                <X size={16} /> Close case
              </button>
            ) : null}
            <div className="flex-1" />
            <ThemeToggle />
            <div className="hidden items-center gap-2 rounded-full border border-neutral-200 py-1 pl-1 pr-3 dark:border-neutral-700 sm:flex">
              <div className="grid h-7 w-7 place-items-center rounded-full bg-olive-600 text-xs font-semibold text-white">
                AL
              </div>
              <span className="text-sm font-medium text-neutral-700 dark:text-neutral-200">Adv. Lin</span>
            </div>
          </header>

          <main className="flex-1 overflow-x-hidden">
            {activeCase ? (
              <CaseWorkspace caseData={activeCase} onUpdated={loadCases} onClose={() => setActiveCaseId(null)} />
            ) : view === 'dashboard' ? (
              <Dashboard cases={cases} loading={loading} onOpen={openCase} onNew={() => setView('new')} />
            ) : view === 'new' ? (
              <NewCase onCreated={(id) => { openCase(id); void loadCases(); }} onCancel={() => setView('dashboard')} />
            ) : (
              <Templates />
            )}
          </main>
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;
