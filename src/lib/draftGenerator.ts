import type { Case, FormField, Milestone } from './types';
import { validateResponses } from './formGenerator';

function fmtMoney(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}

function today(): string {
  return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export interface DraftResult {
  generated: boolean;
  reason?: string;
  missing?: string[];
  draft?: string;
}

export function generateDraft(c: Case): DraftResult {
  const { valid, missing } = validateResponses(c.form_schema, c.form_responses);
  if (!valid) {
    return {
      generated: false,
      reason: 'The client has not provided all required information. The draft cannot be generated until the following fields are completed.',
      missing,
    };
  }

  const r = c.form_responses;
  const get = (id: string) => r[id]?.trim() || '—';
  const clientName = get('client_name') || c.client_name || 'THE CLIENT';
  const counterparty = get('counterparty') || 'THE OTHER PARTY';
  const effectiveDate = get('effective_date') || today();
  const governingLaw = get('governing_law') || 'the applicable jurisdiction';
  const feeTotal = Number(get('fee_total') || c.fee_total || 0);

  const milestones: Milestone[] =
    c.milestones && c.milestones.length > 0
      ? c.milestones
      : [
          { label: 'Signing deposit', amount: Math.round(feeTotal * 0.2), due: 'Upon execution', paid: false },
          { label: 'Interim payment', amount: Math.round(feeTotal * 0.4), due: 'Mid-term milestone', paid: false },
          { label: 'Final payment', amount: Math.round(feeTotal * 0.4), due: 'Upon completion', paid: false },
        ];

  const titleUpper = c.title.toUpperCase();

  // Build clause blocks based on practice area / available fields
  const clauses: string[] = [];

  clauses.push(
    `1. PARTIES\n\nThis Agreement is entered into between ${clientName} ("Client") and ${counterparty} ("Counterparty"), collectively the "Parties" and individually a "Party."`
  );

  clauses.push(
    `2. RECITALS\n\nWHEREAS, the Parties desire to formalize their arrangement as described herein;\n\nWHEREAS, the Client has engaged counsel to prepare this Agreement in connection with the matter described as: ${c.case_summary};\n\nNOW, THEREFORE, in consideration of the mutual covenants set forth herein, the Parties agree as follows.`
  );

  clauses.push(`3. EFFECTIVE DATE\n\nThis Agreement shall be effective as of ${effectiveDate}.`);

  // Scope / subject matter
  const scope = get('scope') || get('services') || get('dispute') || get('purpose') || c.case_summary;
  clauses.push(`4. SCOPE OF AGREEMENT\n\nThe scope of this Agreement is as follows: ${scope}.`);

  const deliverables = get('deliverables');
  if (deliverables && deliverables !== '—') {
    clauses.push(`5. DELIVERABLES\n\nThe Counterparty shall provide the following deliverables: ${deliverables}.`);
  }

  // Compensation
  const comp = [
    `COMPENSATION AND PAYMENT MILESTONES`,
    ``,
    `The total contract value is ${fmtMoney(feeTotal)}, payable according to the following milestones:`,
    ``,
    ...milestones.map(
      (m, i) => `  ${i + 1}. ${m.label} — ${fmtMoney(m.amount)} — Due: ${m.due}`
    ),
    ``,
    `All payments shall be made by wire transfer to the account designated by the Client. Late payments shall accrue interest at 1.5% per month.`,
  ];
  clauses.push(comp.join('\n'));

  // IP / ownership
  const ipOwner = get('ip_owner');
  if (ipOwner && ipOwner !== '—') {
    clauses.push(`INTELLECTUAL PROPERTY\n\n${ipOwner}. All rights not expressly granted are reserved by the respective Party.`);
  }

  // Confidentiality
  const conf = get('confidentiality') || get('confidentiality_clause');
  if (conf && conf !== '—') {
    clauses.push(`CONFIDENTIALITY\n\n${conf}. Each Party shall hold the other Party's confidential information in strict confidence and shall not disclose it to any third party without prior written consent.`);
  } else {
    clauses.push(`CONFIDENTIALITY\n\nEach Party shall keep confidential all non-public information disclosed by the other Party in connection with this Agreement and shall use such information solely for the purposes of this Agreement.`);
  }

  // Term and termination
  const term = get('term') || get('lease_term');
  const termination = get('termination') || get('termination_notice');
  const termClause = [
    `TERM AND TERMINATION`,
    ``,
    term && term !== '—' ? `The term of this Agreement shall be ${term}.` : `The term of this Agreement shall commence on the Effective Date and continue until the obligations are fulfilled.`,
    termination && termination !== '—' ? `Termination: ${termination}.` : `Either Party may terminate this Agreement for material breach upon thirty (30) days written notice, provided the breach is not cured within such period.`,
  ].filter(Boolean);
  clauses.push(termClause.join('\n'));

  // Dispute resolution
  const dispute = get('dispute_resolution');
  if (dispute && dispute !== '—') {
    clauses.push(`DISPUTE RESOLUTION\n\nAny dispute arising out of this Agreement shall be resolved through ${dispute.toLowerCase()}.`);
  } else {
    clauses.push(`DISPUTE RESOLUTION\n\nAny dispute arising out of or relating to this Agreement shall be resolved by binding arbitration administered in ${governingLaw}, in accordance with the commercial arbitration rules then in effect.`);
  }

  clauses.push(`GOVERNING LAW\n\nThis Agreement shall be governed by and construed in accordance with the laws of ${governingLaw}, without regard to its conflict of law principles.`);

  clauses.push(`ENTIRE AGREEMENT\n\nThis Agreement constitutes the entire understanding between the Parties with respect to its subject matter and supersedes all prior agreements, whether written or oral. Any amendment must be in writing and signed by both Parties.`);

  clauses.push(`SEVERABILITY\n\nIf any provision of this Agreement is held to be invalid or unenforceable, the remaining provisions shall remain in full force and effect.`);

  // Signatures
  const signatureBlock = [
    `SIGNATURES`,
    ``,
    `IN WITNESS WHEREOF, the Parties have executed this Agreement as of the Effective Date.`,
    ``,
    `_____________________________          _____________________________`,
    `${clientName}                               ${counterparty}`,
    `By: ________________________            By: ________________________`,
    `Date: ______________________            Date: ______________________`,
  ];
  clauses.push(signatureBlock.join('\n'));

  const body = clauses.map((c, i) => {
    const num = c.match(/^(\d+\.\s)/);
    if (num) return c;
    return `${numberHeading(i + 5, clauses.length)}. ${c}`;
  }).join('\n\n');

  const draft = `${titleUpper}\n${'='.repeat(titleUpper.length)}\n\nPrepared by EasyLaw | Draft generated on ${today()}\nMatter: ${c.practice_area}\n\n${body}\n\n— END OF DOCUMENT —`;

  return { generated: true, draft };
}

function numberHeading(idx: number, total: number): string {
  return String(idx);
}

export function generateDefaultMilestones(feeTotal: number): Milestone[] {
  if (feeTotal <= 0) {
    return [
      { label: 'Signing deposit', amount: 0, due: 'Upon execution', paid: false },
      { label: 'Final payment', amount: 0, due: 'Upon completion', paid: false },
    ];
  }
  return [
    { label: 'Signing deposit', amount: Math.round(feeTotal * 0.25), due: 'Upon execution', paid: false },
    { label: 'Interim milestone', amount: Math.round(feeTotal * 0.35), due: 'Mid-term', paid: false },
    { label: 'Final delivery', amount: Math.round(feeTotal * 0.4), due: 'Upon completion', paid: false },
  ];
}
