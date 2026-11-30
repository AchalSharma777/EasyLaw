import type { FormField } from './types';

const FIELD_BANK: Record<string, FormField[]> = {
  common: [
    { id: 'client_name', label: 'Full legal name of the client / entity', type: 'text', required: true },
    { id: 'client_address', label: 'Registered address of the client', type: 'text', required: true },
    { id: 'counterparty', label: 'Full legal name of the other party', type: 'text', required: true },
    { id: 'effective_date', label: 'Effective date of the agreement', type: 'date', required: true },
    { id: 'governing_law', label: 'Governing law / jurisdiction', type: 'text', required: true, helpText: 'e.g. State of California, USA' },
    { id: 'fee_total', label: 'Total contract value (USD)', type: 'number', required: true },
  ],
  'Employment Law': [
    { id: 'position', label: 'Job title / position', type: 'text', required: true },
    { id: 'salary', label: 'Annual salary (USD)', type: 'number', required: true },
    { id: 'start_date', label: 'Employment start date', type: 'date', required: true },
    { id: 'term', label: 'Employment term (e.g. 12 months, at-will)', type: 'text', required: true },
    { id: 'benefits', label: 'Benefits and perks included', type: 'textarea', required: false },
    { id: 'termination_notice', label: 'Termination notice period', type: 'text', required: true },
  ],
  'Real Estate': [
    { id: 'property_address', label: 'Full property address', type: 'text', required: true },
    { id: 'property_type', label: 'Property type', type: 'select', required: true, options: ['Residential', 'Commercial', 'Industrial', 'Land'] },
    { id: 'purchase_price', label: 'Purchase / lease price (USD)', type: 'number', required: true },
    { id: 'closing_date', label: 'Target closing date', type: 'date', required: true },
    { id: 'deposit', label: 'Earnest money deposit (USD)', type: 'number', required: true },
  ],
  'Technology & IP': [
    { id: 'scope', label: 'Project description and scope of work', type: 'textarea', required: true },
    { id: 'deliverables', label: 'Key deliverables', type: 'textarea', required: true },
    { id: 'ip_owner', label: 'Who owns the intellectual property produced?', type: 'text', required: true },
    { id: 'delivery_date', label: 'Expected delivery / completion date', type: 'date', required: true },
    { id: 'confidentiality', label: 'Confidentiality obligations (summary)', type: 'textarea', required: false },
  ],
  'Corporate / M&A': [
    { id: 'deal_type', label: 'Deal type', type: 'select', required: true, options: ['Asset Purchase', 'Stock Purchase', 'Merger', 'Joint Venture'] },
    { id: 'consideration', label: 'Total consideration (USD)', type: 'number', required: true },
    { id: 'closing_conditions', label: 'Closing conditions', type: 'textarea', required: true },
    { id: 'representations', label: 'Key representations & warranties', type: 'textarea', required: false },
  ],
  'Non-Disclosure (NDA)': [
    { id: 'purpose', label: 'Purpose of disclosure', type: 'textarea', required: true },
    { id: 'duration', label: 'Confidentiality duration (e.g. 3 years)', type: 'text', required: true },
    { id: 'exclusions', label: 'Excluded information', type: 'textarea', required: false },
  ],
  'Service Agreement': [
    { id: 'services', label: 'Description of services to be provided', type: 'textarea', required: true },
    { id: 'payment_schedule', label: 'Payment schedule description', type: 'text', required: true },
    { id: 'term', label: 'Agreement term', type: 'text', required: true },
    { id: 'termination', label: 'Termination conditions', type: 'textarea', required: false },
  ],
  'Lease Agreement': [
    { id: 'premises', label: 'Leased premises address', type: 'text', required: true },
    { id: 'monthly_rent', label: 'Monthly rent (USD)', type: 'number', required: true },
    { id: 'lease_term', label: 'Lease term (months)', type: 'number', required: true },
    { id: 'security_deposit', label: 'Security deposit (USD)', type: 'number', required: true },
    { id: 'use', label: 'Permitted use of premises', type: 'text', required: true },
  ],
  'Settlement & Release': [
    { id: 'dispute', label: 'Description of the dispute being settled', type: 'textarea', required: true },
    { id: 'settlement_amount', label: 'Settlement amount (USD)', type: 'number', required: true },
    { id: 'release_scope', label: 'Scope of claims released', type: 'textarea', required: true },
  ],
};

export function generateForm(practiceArea: string, caseSummary: string): FormField[] {
  const area = FIELD_BANK[practiceArea];
  const base = FIELD_BANK.common.slice();
  const fields: FormField[] = area ? [...base, ...area] : base;

  const summary = caseSummary.toLowerCase();
  if (summary.includes('payment') || summary.includes('milestone')) {
    if (!fields.find((f) => f.id === 'milestones')) {
      fields.push({ id: 'milestones', label: 'Payment milestones (describe each)', type: 'textarea', required: false });
    }
  }
  if (summary.includes('confidential') || summary.includes('nda')) {
    if (!fields.find((f) => f.id === 'confidentiality_clause')) {
      fields.push({ id: 'confidentiality_clause', label: 'Confidentiality clause details', type: 'textarea', required: false });
    }
  }
  if (summary.includes('arbitration') || summary.includes('dispute')) {
    if (!fields.find((f) => f.id === 'dispute_resolution')) {
      fields.push({ id: 'dispute_resolution', label: 'Dispute resolution method', type: 'select', required: false, options: ['Litigation', 'Binding Arbitration', 'Mediation', 'Negotiation'] });
    }
  }
  return fields;
}

export function validateResponses(
  fields: FormField[],
  responses: Record<string, string>
): { valid: boolean; missing: string[] } {
  const missing: string[] = [];
  for (const f of fields) {
    if (f.required) {
      const val = responses[f.id]?.trim();
      if (!val) missing.push(f.label);
    }
  }
  return { valid: missing.length === 0, missing };
}
