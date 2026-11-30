import { Briefcase, FilePlus2, Clock, CheckCircle2, Scale, ArrowRight } from 'lucide-react';
import type { Case, CaseStatus } from '../lib/types';
import { STATUS_LABELS, STATUS_ORDER, statusColor } from '../lib/types';
import { Badge } from '../components/Badge';

interface DashboardProps {
  cases: Case[];
  loading: boolean;
  onOpen: (id: string) => void;
  onNew: () => void;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function Dashboard({ cases, loading, onOpen, onNew }: DashboardProps) {
  const counts = STATUS_ORDER.reduce<Record<CaseStatus, number>>((acc, s) => {
    acc[s] = cases.filter((c) => c.status === s).length;
    return acc;
  }, { form_drafting: 0, awaiting_client: 0, review: 0, awaiting_agreement: 0, payment: 0, stamped: 0, dismissed: 0 });

  const totalFee = cases.reduce((sum, c) => sum + Number(c.fee_total || 0), 0);
  const stampedCount = counts.stamped;
  const activeCount = cases.filter((c) => c.status !== 'stamped' && c.status !== 'dismissed').length;

  const stats = [
    { label: 'Active Cases', value: activeCount, icon: Briefcase, accent: 'text-olive-600 dark:text-olive-400' },
    { label: 'Awaiting Client', value: counts.awaiting_client + counts.form_drafting, icon: Clock, accent: 'text-amber-600 dark:text-amber-400' },
    { label: 'Stamped (Closed)', value: stampedCount, icon: CheckCircle2, accent: 'text-green-600 dark:text-green-400' },
    { label: 'Total Contract Value', value: `$${totalFee.toLocaleString()}`, icon: Scale, accent: 'text-neutral-700 dark:text-neutral-200' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-neutral-900 dark:text-neutral-50">Dashboard</h1>
          <p className="mt-1.5 text-neutral-500 dark:text-neutral-400">
            Track every matter from intake to a stamped, finalized contract.
          </p>
        </div>
        <button onClick={onNew} className="btn-primary btn-md self-start sm:self-auto">
          <FilePlus2 size={18} /> New Case
        </button>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{s.label}</span>
                <Icon size={20} className={s.accent} />
              </div>
              <p className="mt-3 text-2xl font-semibold text-neutral-900 dark:text-neutral-50">{s.value}</p>
            </div>
          );
        })}
      </div>

      {/* Pipeline */}
      <div className="mt-10">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">Case Pipeline</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {STATUS_ORDER.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <Badge className={statusColor(s)}>
                {STATUS_LABELS[s]} <span className="ml-1 rounded-full bg-black/10 px-1.5 dark:bg-white/20">{counts[s]}</span>
              </Badge>
              {i < STATUS_ORDER.length - 1 && <ArrowRight size={14} className="text-neutral-300 dark:text-neutral-600" />}
            </div>
          ))}
        </div>
      </div>

      {/* Cases list */}
      <div className="mt-10">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">All Matters</h2>

        {loading ? (
          <div className="mt-4 space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="card h-24 animate-pulse-soft bg-neutral-100 dark:bg-neutral-900" />
            ))}
          </div>
        ) : cases.length === 0 ? (
          <div className="mt-4 card p-12 text-center">
            <Briefcase size={40} className="mx-auto text-neutral-300 dark:text-neutral-600" />
            <p className="mt-4 font-medium text-neutral-700 dark:text-neutral-200">No cases yet</p>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              Start by creating a new case for an approaching client.
            </p>
            <button onClick={onNew} className="btn-primary btn-md mt-5">
              <FilePlus2 size={18} /> Create your first case
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {cases.map((c) => (
              <button
                key={c.id}
                onClick={() => onOpen(c.id)}
                className="card group flex w-full items-center gap-4 p-5 text-left transition-all hover:shadow-card hover:border-olive-300 dark:hover:border-olive-700"
              >
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-olive-100 text-olive-700 dark:bg-olive-900/60 dark:text-olive-300">
                  <Briefcase size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-semibold text-neutral-900 dark:text-neutral-50">{c.title}</h3>
                  </div>
                  <p className="mt-0.5 truncate text-sm text-neutral-500 dark:text-neutral-400">
                    {c.client_name || 'Unnamed client'} · {c.practice_area}
                  </p>
                </div>
                <div className="hidden sm:block">
                  <Badge className={statusColor(c.status)}>{STATUS_LABELS[c.status]}</Badge>
                </div>
                <div className="hidden text-right text-sm text-neutral-500 dark:text-neutral-400 md:block">
                  <p>{formatDate(c.created_at)}</p>
                  {Number(c.fee_total) > 0 && <p className="font-medium text-neutral-700 dark:text-neutral-300">${Number(c.fee_total).toLocaleString()}</p>}
                </div>
                <ArrowRight size={18} className="shrink-0 text-neutral-300 transition-transform group-hover:translate-x-1 group-hover:text-olive-500 dark:text-neutral-600" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
