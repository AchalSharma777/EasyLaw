import { useState } from 'react';
import {
  ArrowLeft, FileText, ClipboardList, Gavel, CreditCard, Sparkles, Loader2,
  Check, X, AlertTriangle, Stamp, Download, User, Mail, Phone, Scale,
} from 'lucide-react';
import type { Case, Milestone } from '../lib/types';
import { STATUS_LABELS, statusColor } from '../lib/types';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { supabase } from '../lib/supabase';
import { validateResponses } from '../lib/formGenerator';
import { generateDraft, generateDefaultMilestones } from '../lib/draftGenerator';

interface CaseWorkspaceProps {
  caseData: Case;
  onUpdated: () => void;
  onClose: () => void;
}

type Tab = 'overview' | 'form' | 'draft' | 'payment';

export function CaseWorkspace({ caseData, onUpdated, onClose }: CaseWorkspaceProps) {
  const [tab, setTab] = useState<Tab>('overview');
  const [saving, setSaving] = useState(false);
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [genMissing, setGenMissing] = useState<string[] | null>(null);
  const [showDismiss, setShowDismiss] = useState(false);
  const [showStamp, setShowStamp] = useState(false);
  const [copied, setCopied] = useState(false);

  const c = caseData;
  const responses = c.form_responses ?? {};
  const validation = validateResponses(c.form_schema, responses);

  async function patch(updates: Partial<Case>) {
    setSaving(true);
    const { error } = await supabase.from('cases').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', c.id);
    setSaving(false);
    if (error) console.error('Update failed', error);
    onUpdated();
  }

  async function saveResponses(newResponses: Record<string, string>) {
    setSaving(true);
    const { error } = await supabase
      .from('cases')
      .update({ form_responses: newResponses, updated_at: new Date().toISOString() })
      .eq('id', c.id);
    setSaving(false);
    if (error) console.error('Save responses failed', error);
    onUpdated();
  }

  async function handleGenerateDraft() {
    setGenLoading(true);
    setGenError(null);
    setGenMissing(null);
    // Simulate generation latency
    await new Promise((r) => setTimeout(r, 1400));
    const result = generateDraft(c);
    setGenLoading(false);
    if (!result.generated) {
      setGenError(result.reason ?? 'Could not generate draft.');
      setGenMissing(result.missing ?? []);
      await patch({ draft_status: 'rejected', status: 'review' });
      return;
    }
    const milestones = c.milestones?.length ? c.milestones : generateDefaultMilestones(Number(c.fee_total));
    await patch({
      draft: result.draft,
      draft_status: 'generated',
      status: 'awaiting_agreement',
      milestones,
    });
    setTab('draft');
  }

  async function handleAgree() {
    await patch({ agreed: true, status: 'payment' });
    setTab('payment');
  }

  async function handleDisagree() {
    await patch({ agreed: false, status: 'dismissed' });
  }

  async function handleConfirmDismiss() {
    setShowDismiss(false);
    await handleDisagree();
  }

  async function handleStamp() {
    setShowStamp(false);
    await patch({ stamped: true, status: 'stamped' });
  }

  async function toggleMilestonePaid(index: number, paid: boolean) {
    const ms = [...(c.milestones ?? [])];
    ms[index] = { ...ms[index], paid };
    const allPaid = ms.every((m) => m.paid);
    await patch({ milestones: ms, payment_status: allPaid ? 'paid' : 'partial' });
  }

  function copyDraft() {
    if (c.draft) {
      navigator.clipboard.writeText(c.draft);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const tabs: { id: Tab; label: string; icon: typeof FileText }[] = [
    { id: 'overview', label: 'Overview', icon: FileText },
    { id: 'form', label: 'Client Form', icon: ClipboardList },
    { id: 'draft', label: 'Draft', icon: Gavel },
    { id: 'payment', label: 'Payment', icon: CreditCard },
  ];

  const paidAmount = (c.milestones ?? []).filter((m) => m.paid).reduce((s, m) => s + m.amount, 0);
  const totalAmount = (c.milestones ?? []).reduce((s, m) => s + m.amount, 0) || Number(c.fee_total);

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="border-b border-neutral-200 bg-white px-4 py-5 dark:border-neutral-800 dark:bg-neutral-900 lg:px-8">
        <button onClick={onClose} className="btn-ghost btn-sm mb-3">
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">{c.title}</h1>
              <Badge className={statusColor(c.status)}>{STATUS_LABELS[c.status]}</Badge>
            </div>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {c.practice_area} · {c.client_name || 'Unnamed client'}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-5 flex gap-1 overflow-x-auto">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-olive-100 text-olive-800 dark:bg-olive-900/60 dark:text-olive-100'
                    : 'text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800'
                }`}
              >
                <Icon size={16} /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
        {tab === 'overview' && (
          <OverviewTab c={c} onGoForm={() => setTab('form')} onGoDraft={() => setTab('draft')} />
        )}

        {tab === 'form' && (
          <FormTab
            c={c}
            saving={saving}
            onSave={saveResponses}
            onMarkReceived={() => patch({ status: 'review' })}
          />
        )}

        {tab === 'draft' && (
          <DraftTab
            c={c}
            genLoading={genLoading}
            genError={genError}
            genMissing={genMissing}
            validation={validation}
            onGenerate={handleGenerateDraft}
            onAgree={handleAgree}
            onDisagree={() => setShowDismiss(true)}
            onStamp={() => setShowStamp(true)}
            onCopy={copyDraft}
            copied={copied}
            onGoForm={() => setTab('form')}
          />
        )}

        {tab === 'payment' && (
          <PaymentTab
            c={c}
            paidAmount={paidAmount}
            totalAmount={totalAmount}
            onTogglePaid={toggleMilestonePaid}
            onStamp={() => setShowStamp(true)}
          />
        )}
      </div>

      {/* Dismiss modal */}
      <Modal
        open={showDismiss}
        onClose={() => setShowDismiss(false)}
        title="Dismiss this case?"
        subtitle="The client disagrees with the draft. This will close the matter."
        size="md"
        footer={
          <>
            <button onClick={() => setShowDismiss(false)} className="btn-ghost btn-md">Cancel</button>
            <button onClick={handleConfirmDismiss} className="btn-danger btn-md">
              <X size={18} /> Dismiss case
            </button>
          </>
        }
      >
        <p className="text-sm text-neutral-600 dark:text-neutral-300">
          Dismissing marks the case as closed without a finalized contract. The draft and form responses are preserved for your records.
        </p>
      </Modal>

      {/* Stamp modal */}
      <Modal
        open={showStamp}
        onClose={() => setShowStamp(false)}
        title="Stamp the draft"
        subtitle="Finalize and certify this contract as the lawyer of record."
        size="md"
        footer={
          <>
            <button onClick={() => setShowStamp(false)} className="btn-ghost btn-md">Cancel</button>
            <button onClick={handleStamp} className="btn-primary btn-md">
              <Stamp size={18} /> Stamp & finalize
            </button>
          </>
        }
      >
        <div className="flex items-center gap-3 rounded-lg bg-olive-50 p-4 dark:bg-olive-950/40">
          <Stamp size={24} className="text-olive-600 dark:text-olive-400" />
          <div className="text-sm text-olive-800 dark:text-olive-200">
            <p className="font-medium">Certify this draft</p>
            <p className="mt-0.5 text-olive-700/80 dark:text-olive-300/70">
              Stamping marks the contract as executed and closes the case successfully.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ---------- Overview ---------- */

function OverviewTab({ c, onGoForm, onGoDraft }: { c: Case; onGoForm: () => void; onGoDraft: () => void }) {
  const fields = c.form_schema ?? [];
  const filled = fields.filter((f) => c.form_responses?.[f.id]?.trim()).length;
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="card p-6 lg:col-span-2">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">Matter Summary</h2>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{c.case_summary}</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <InfoRow icon={<Scale size={16} />} label="Practice area" value={c.practice_area} />
          <InfoRow icon={<User size={16} />} label="Client" value={c.client_name || '—'} />
          <InfoRow icon={<Mail size={16} />} label="Email" value={c.client_email || '—'} />
          <InfoRow icon={<Phone size={16} />} label="Phone" value={c.client_phone || '—'} />
        </div>

        <div className="mt-6 rounded-lg border border-neutral-200 p-4 dark:border-neutral-700">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Form progress</span>
            <span className="text-sm text-neutral-500 dark:text-neutral-400">{filled} / {fields.length} answered</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
            <div
              className="h-full rounded-full bg-olive-500 transition-all"
              style={{ width: `${fields.length ? (filled / fields.length) * 100 : 0}%` }}
            />
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={onGoForm} className="btn-secondary btn-sm">Open form</button>
            <button onClick={onGoDraft} className="btn-outline btn-sm">Go to draft</button>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">Workflow</h2>
        <ol className="mt-4 space-y-3">
          {[
            { label: 'Generate AI form', done: fields.length > 0 },
            { label: 'Client fills form', done: filled === fields.length && fields.length > 0 },
            { label: 'Generate draft', done: c.draft_status === 'generated' },
            { label: 'Client agrees', done: c.agreed },
            { label: 'Payment collected', done: c.payment_status === 'paid' },
            { label: 'Lawyer stamps draft', done: c.stamped },
          ].map((step, i) => (
            <li key={i} className="flex items-center gap-3 text-sm">
              <span
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                  step.done ? 'bg-olive-600 text-white' : 'bg-neutral-200 text-neutral-400 dark:bg-neutral-700'
                }`}
              >
                {step.done ? <Check size={13} /> : i + 1}
              </span>
              <span className={step.done ? 'text-neutral-700 dark:text-neutral-200' : 'text-neutral-400 dark:text-neutral-500'}>
                {step.label}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
        {icon} {label}
      </div>
      <p className="mt-1 text-sm text-neutral-800 dark:text-neutral-100">{value}</p>
    </div>
  );
}

/* ---------- Form tab ---------- */

function FormTab({
  c, saving, onSave, onMarkReceived,
}: {
  c: Case;
  saving: boolean;
  onSave: (r: Record<string, string>) => void;
  onMarkReceived: () => void;
}) {
  const [responses, setResponses] = useState<Record<string, string>>(c.form_responses ?? {});
  const fields = c.form_schema ?? [];

  function update(id: string, val: string) {
    setResponses((prev) => ({ ...prev, [id]: val }));
  }

  const filled = fields.filter((f) => responses[f.id]?.trim()).length;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="card p-6 lg:col-span-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">Client Questionnaire</h2>
          <Badge className="bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">{filled}/{fields.length}</Badge>
        </div>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Fill this on behalf of the client, or share it with them to complete. Required fields are marked with *.
        </p>

        <div className="mt-5 space-y-4">
          {fields.length === 0 && (
            <p className="text-sm text-neutral-400">No questions have been defined for this case yet.</p>
          )}
          {fields.map((f, i) => (
            <div key={f.id}>
              <label className="label">
                <span className="text-neutral-400 dark:text-neutral-500">{i + 1}.</span> {f.label}{' '}
                {f.required && <span className="text-red-500">*</span>}
              </label>
              {f.type === 'textarea' ? (
                <textarea className="input min-h-24" value={responses[f.id] ?? ''} onChange={(e) => update(f.id, e.target.value)} />
              ) : f.type === 'select' ? (
                <select className="input" value={responses[f.id] ?? ''} onChange={(e) => update(f.id, e.target.value)}>
                  <option value="">Select…</option>
                  {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input className="input" type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'} value={responses[f.id] ?? ''} onChange={(e) => update(f.id, e.target.value)} />
              )}
              {f.helpText && <p className="mt-1 text-xs text-neutral-400 dark:text-neutral-500">{f.helpText}</p>}
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-neutral-200 pt-5 dark:border-neutral-800">
          <button onClick={() => onSave(responses)} disabled={saving} className="btn-primary btn-md">
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
            Save responses
          </button>
          <button onClick={onMarkReceived} disabled={saving} className="btn-outline btn-md">
            Mark form received
          </button>
        </div>
      </div>

      <div className="card h-fit p-6">
        <h3 className="font-semibold text-neutral-900 dark:text-neutral-50">How this works</h3>
        <ol className="mt-3 space-y-3 text-sm text-neutral-600 dark:text-neutral-300">
          <li>1. The client completes the questionnaire above.</li>
          <li>2. You save and mark the form as received.</li>
          <li>3. The Draft Generator reviews the answers.</li>
          <li>4. If all required fields are complete, a contract draft is produced. Otherwise it is rejected.</li>
        </ol>
      </div>
    </div>
  );
}

/* ---------- Draft tab ---------- */

function DraftTab({
  c, genLoading, genError, genMissing, validation, onGenerate, onAgree, onDisagree, onStamp, onCopy, copied, onGoForm,
}: {
  c: Case;
  genLoading: boolean;
  genError: string | null;
  genMissing: string[] | null;
  validation: { valid: boolean; missing: string[] };
  onGenerate: () => void;
  onAgree: () => void;
  onDisagree: () => void;
  onStamp: () => void;
  onCopy: () => void;
  copied: boolean;
  onGoForm: () => void;
}) {
  const hasDraft = c.draft_status === 'generated' && c.draft;
  const canGenerate = validation.valid;

  return (
    <div className="space-y-5">
      {/* Action bar */}
      <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">Draft Generator</h2>
          <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">
            {hasDraft
              ? 'A draft has been generated. Review it below.'
              : validation.valid
              ? 'All required information is present. Generate the contract draft.'
              : `${validation.missing.length} required field(s) are still missing from the client form.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!hasDraft && (
            <>
              {!validation.valid && (
                <button onClick={onGoForm} className="btn-outline btn-sm">
                  <ClipboardList size={16} /> Complete form
                </button>
              )}
              <button onClick={onGenerate} disabled={genLoading} className="btn-primary btn-md">
                {genLoading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                {genLoading ? 'Generating…' : 'Generate draft'}
              </button>
            </>
          )}
          {hasDraft && (
            <>
              <button onClick={onCopy} className="btn-outline btn-sm">
                {copied ? <Check size={16} /> : <Download size={16} />} {copied ? 'Copied' : 'Copy'}
              </button>
              {c.status === 'awaiting_agreement' && (
                <>
                  <button onClick={onDisagree} className="btn-danger btn-sm">
                    <X size={16} /> Client disagrees
                  </button>
                  <button onClick={onAgree} className="btn-primary btn-md">
                    <Check size={18} /> Client agrees
                  </button>
                </>
              )}
              {c.status === 'payment' && (
                <button onClick={onStamp} className="btn-primary btn-md">
                  <Stamp size={18} /> Stamp draft
                </button>
              )}
              {c.status === 'stamped' && (
                <Badge className="bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200">
                  <Check size={14} /> Finalized & stamped
                </Badge>
              )}
            </>
          )}
        </div>
      </div>

      {/* Generation error */}
      {genError && (
        <div className="card border-red-200 p-5 dark:border-red-900/50">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-red-500" />
            <div>
              <p className="font-medium text-red-700 dark:text-red-300">Draft not generated</p>
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{genError}</p>
              {genMissing && genMissing.length > 0 && (
                <ul className="mt-2 list-inside list-disc text-sm text-red-600 dark:text-red-400">
                  {genMissing.map((m) => <li key={m}>{m}</li>)}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Draft document */}
      {hasDraft && (
        <div className="card overflow-hidden animate-slide-up">
          <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-50 px-5 py-3 dark:border-neutral-800 dark:bg-neutral-900/60">
            <div className="flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-300">
              <FileText size={16} /> Generated contract
            </div>
            <Badge className="bg-olive-100 text-olive-800 dark:bg-olive-900/50 dark:text-olive-200">
              {c.practice_area}
            </Badge>
          </div>
          <pre className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap bg-white p-6 font-mono text-[13px] leading-relaxed text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
            {c.draft}
          </pre>
        </div>
      )}

      {/* Empty state */}
      {!hasDraft && !genLoading && !genError && (
        <div className="card p-12 text-center">
          <Gavel size={40} className="mx-auto text-neutral-300 dark:text-neutral-600" />
          <p className="mt-4 font-medium text-neutral-700 dark:text-neutral-200">No draft yet</p>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {canGenerate
              ? 'Click "Generate draft" to produce the contract.'
              : 'The client form must be completed before a draft can be generated.'}
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------- Payment tab ---------- */

function PaymentTab({
  c, paidAmount, totalAmount, onTogglePaid, onStamp,
}: {
  c: Case;
  paidAmount: number;
  totalAmount: number;
  onTogglePaid: (i: number, paid: boolean) => void;
  onStamp: () => void;
}) {
  const milestones = c.milestones ?? [];
  const pct = totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="card p-6 lg:col-span-2">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">Payment Milestones</h2>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Track each payment as the client settles it. Marking all milestones paid enables stamping.
        </p>

        <div className="mt-5 space-y-3">
          {milestones.length === 0 && (
            <p className="text-sm text-neutral-400">No milestones defined for this case.</p>
          )}
          {milestones.map((m, i) => (
            <div key={i} className="flex items-center gap-4 rounded-lg border border-neutral-200 p-4 dark:border-neutral-700">
              <button
                onClick={() => onTogglePaid(i, !m.paid)}
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition-colors ${
                  m.paid
                    ? 'border-olive-600 bg-olive-600 text-white'
                    : 'border-neutral-300 text-transparent hover:border-olive-400 dark:border-neutral-600'
                }`}
                aria-label={m.paid ? 'Mark unpaid' : 'Mark paid'}
              >
                <Check size={15} />
              </button>
              <div className="flex-1">
                <p className={`font-medium ${m.paid ? 'text-neutral-500 line-through dark:text-neutral-500' : 'text-neutral-900 dark:text-neutral-50'}`}>
                  {m.label}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">{m.due}</p>
              </div>
              <span className="font-semibold text-neutral-800 dark:text-neutral-100">
                ${m.amount.toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        {c.status === 'payment' && pct === 100 && (
          <div className="mt-5 flex items-center justify-end">
            <button onClick={onStamp} className="btn-primary btn-md">
              <Stamp size={18} /> Stamp draft
            </button>
          </div>
        )}
      </div>

      <div className="card h-fit p-6">
        <h3 className="font-semibold text-neutral-900 dark:text-neutral-50">Summary</h3>
        <div className="mt-4">
          <div className="flex items-end justify-between">
            <span className="text-sm text-neutral-500 dark:text-neutral-400">Collected</span>
            <span className="text-2xl font-semibold text-olive-700 dark:text-olive-300">
              ${paidAmount.toLocaleString()}
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
            <div className="h-full rounded-full bg-olive-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-xs text-neutral-400 dark:text-neutral-500">
            <span>{pct}% paid</span>
            <span>of ${totalAmount.toLocaleString()}</span>
          </div>
        </div>

        <div className="mt-6 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-neutral-500 dark:text-neutral-400">Status</span>
            <span className="font-medium capitalize text-neutral-800 dark:text-neutral-100">{c.payment_status}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500 dark:text-neutral-400">Client agreed</span>
            <span className="font-medium text-neutral-800 dark:text-neutral-100">{c.agreed ? 'Yes' : 'No'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
