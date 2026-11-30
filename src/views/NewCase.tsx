import { useState } from 'react';
import { ArrowLeft, Sparkles, FileText, Loader2, Plus, Trash2, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { generateForm } from '../lib/formGenerator';
import { PRACTICE_AREAS, type CaseInsert, type FormField } from '../lib/types';

interface NewCaseProps {
  onCreated: (id: string) => void;
  onCancel: () => void;
}

export function NewCase({ onCreated, onCancel }: NewCaseProps) {
  const [step, setStep] = useState<'details' | 'form'>('details');
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [practiceArea, setPracticeArea] = useState<string>(PRACTICE_AREAS[0]);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [caseSummary, setCaseSummary] = useState('');
  const [feeTotal, setFeeTotal] = useState('');

  const [fields, setFields] = useState<FormField[]>([]);

  const canGenerate = title.trim() && practiceArea.trim() && caseSummary.trim();

  function handleGenerate() {
    if (!canGenerate) return;
    setGenerating(true);
    setError(null);
    // Simulate AI generation latency
    setTimeout(() => {
      const generated = generateForm(practiceArea, caseSummary);
      setFields(generated);
      setGenerating(false);
      setStep('form');
    }, 1100);
  }

  function updateField(id: string, patch: Partial<FormField>) {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }

  function removeField(id: string) {
    setFields((prev) => prev.filter((f) => f.id !== id));
  }

  function addField() {
    setFields((prev) => [
      ...prev,
      { id: `custom_${Date.now()}`, label: 'New question', type: 'text', required: false },
    ]);
  }

  async function handleSave() {
    if (!canGenerate) return;
    setSaving(true);
    setError(null);
    const insert: CaseInsert = {
      title: title.trim(),
      practice_area: practiceArea,
      client_name: clientName.trim(),
      client_email: clientEmail.trim(),
      client_phone: clientPhone.trim(),
      case_summary: caseSummary.trim(),
      form_schema: fields,
    };
    const { data, error: insertError } = await supabase
      .from('cases')
      .insert({ ...insert, fee_total: Number(feeTotal) || 0, status: 'awaiting_client' })
      .select('id')
      .maybeSingle();
    setSaving(false);
    if (insertError || !data) {
      setError(insertError?.message ?? 'Could not save the case. Please try again.');
      return;
    }
    onCreated(data.id);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8 animate-fade-in">
      <button onClick={onCancel} className="btn-ghost btn-sm mb-4">
        <ArrowLeft size={16} /> Back to dashboard
      </button>

      {/* Stepper */}
      <div className="mb-8 flex items-center gap-3">
        <StepDot n={1} label="Case details" active={step === 'details'} done={step === 'form'} />
        <div className={`h-px flex-1 ${step === 'form' ? 'bg-olive-400' : 'bg-neutral-200 dark:bg-neutral-700'}`} />
        <StepDot n={2} label="AI form" active={step === 'form'} done={false} />
      </div>

      {step === 'details' ? (
        <div className="card p-6 lg:p-8 animate-slide-up">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-olive-100 text-olive-700 dark:bg-olive-900/60 dark:text-olive-300">
              <FileText size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">New Case Intake</h1>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Capture the client and matter details. EasyLaw's AI will draft a tailored questionnaire.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label className="label">Case title *</label>
              <input
                className="input"
                placeholder="e.g. Software Development Agreement — Acme Corp"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="label">Practice area *</label>
              <select className="input" value={practiceArea} onChange={(e) => setPracticeArea(e.target.value)}>
                {PRACTICE_AREAS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Client name</label>
                <input className="input" placeholder="e.g. Jordan Bennett" value={clientName} onChange={(e) => setClientName(e.target.value)} />
              </div>
              <div>
                <label className="label">Client email</label>
                <input className="input" type="email" placeholder="client@example.com" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Client phone</label>
                <input className="input" placeholder="+1 (555) 000-0000" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} />
              </div>
              <div>
                <label className="label">Estimated fee (USD)</label>
                <input className="input" type="number" placeholder="0" value={feeTotal} onChange={(e) => setFeeTotal(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="label">Case summary *</label>
              <textarea
                className="input min-h-28"
                placeholder="Describe the matter, the parties involved, and what the client wants to achieve. Mention payment terms, milestones, confidentiality, or disputes if relevant — the AI uses this to build the form."
                value={caseSummary}
                onChange={(e) => setCaseSummary(e.target.value)}
              />
              <p className="mt-1.5 text-xs text-neutral-400 dark:text-neutral-500">
                The richer the summary, the smarter the generated questionnaire.
              </p>
            </div>
          </div>

          {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}

          <div className="mt-6 flex items-center justify-end gap-3">
            <button onClick={onCancel} className="btn-ghost btn-md">Cancel</button>
            <button onClick={handleGenerate} disabled={!canGenerate || generating} className="btn-primary btn-md">
              {generating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              {generating ? 'Generating form…' : 'Generate AI form'}
            </button>
          </div>
        </div>
      ) : (
        <div className="card p-6 lg:p-8 animate-slide-up">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">Review the AI-generated form</h1>
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                These questions will be sent to the client. Edit, add, or remove fields before saving.
              </p>
            </div>
            <button onClick={() => setStep('details')} className="btn-ghost btn-sm">
              <ArrowLeft size={16} /> Edit details
            </button>
          </div>

          <div className="mt-5 rounded-lg border border-olive-200 bg-olive-50 p-4 dark:border-olive-800 dark:bg-olive-950/40">
            <div className="flex items-center gap-2 text-sm font-medium text-olive-800 dark:text-olive-200">
              <Sparkles size={16} /> AI generated {fields.length} questions for {practiceArea}
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {fields.map((f, i) => (
              <div key={f.id} className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-700">
                <div className="flex items-start gap-3">
                  <span className="mt-2.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                    {i + 1}
                  </span>
                  <div className="flex-1 space-y-3">
                    <input
                      className="input font-medium"
                      value={f.label}
                      onChange={(e) => updateField(f.id, { label: e.target.value })}
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        className="input !w-auto !py-1.5 text-xs"
                        value={f.type}
                        onChange={(e) => updateField(f.id, { type: e.target.value as FormField['type'] })}
                      >
                        <option value="text">Short text</option>
                        <option value="textarea">Long text</option>
                        <option value="number">Number</option>
                        <option value="date">Date</option>
                        <option value="select">Dropdown</option>
                      </select>
                      <label className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                        <input
                          type="checkbox"
                          checked={f.required}
                          onChange={(e) => updateField(f.id, { required: e.target.checked })}
                          className="h-4 w-4 rounded border-neutral-300 text-olive-600 focus:ring-olive-500"
                        />
                        Required
                      </label>
                      <button onClick={() => removeField(f.id)} className="btn-ghost btn-sm ml-auto !text-red-500 hover:!bg-red-50 dark:hover:!bg-red-950/30">
                        <Trash2 size={15} /> Remove
                      </button>
                    </div>
                    {f.type === 'select' && (
                      <input
                        className="input text-xs"
                        placeholder="Options separated by commas"
                        value={f.options?.join(', ') ?? ''}
                        onChange={(e) => updateField(f.id, { options: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                      />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button onClick={addField} className="btn-outline btn-sm mt-4">
            <Plus size={16} /> Add question
          </button>

          {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-neutral-200 pt-5 dark:border-neutral-800">
            <button onClick={onCancel} className="btn-ghost btn-md">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary btn-md">
              {saving ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
              {saving ? 'Saving…' : 'Save case & send to client'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StepDot({ n, label, active, done }: { n: number; label: string; active: boolean; done: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`grid h-7 w-7 place-items-center rounded-full text-xs font-semibold transition-colors ${
          done
            ? 'bg-olive-600 text-white'
            : active
            ? 'bg-olive-600 text-white'
            : 'bg-neutral-200 text-neutral-500 dark:bg-neutral-700 dark:text-neutral-400'
        }`}
      >
        {done ? <Check size={14} /> : n}
      </span>
      <span className={`text-sm font-medium ${active || done ? 'text-neutral-800 dark:text-neutral-100' : 'text-neutral-400 dark:text-neutral-500'}`}>
        {label}
      </span>
    </div>
  );
}
