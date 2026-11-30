export type CaseStatus =
  | 'form_drafting'
  | 'awaiting_client'
  | 'review'
  | 'awaiting_agreement'
  | 'payment'
  | 'stamped'
  | 'dismissed';

export type DraftStatus = 'none' | 'pending' | 'generated' | 'rejected';
export type PaymentStatus = 'unpaid' | 'partial' | 'paid';

export interface Milestone {
  label: string;
  amount: number;
  due: string;
  paid: boolean;
}

export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'date' | 'select';
  required: boolean;
  options?: string[];
  helpText?: string;
}

export interface Case {
  id: string;
  title: string;
  practice_area: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  case_summary: string;
  form_schema: FormField[];
  form_responses: Record<string, string>;
  draft: string | null;
  draft_status: DraftStatus;
  status: CaseStatus;
  milestones: Milestone[];
  payment_status: PaymentStatus;
  agreed: boolean;
  stamped: boolean;
  fee_total: number;
  created_at: string;
  updated_at: string;
}

export interface CaseInsert {
  title: string;
  practice_area: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  case_summary: string;
  form_schema: FormField[];
}

export const PRACTICE_AREAS = [
  'Employment Law',
  'Real Estate',
  'Technology & IP',
  'Corporate / M&A',
  'Non-Disclosure (NDA)',
  'Service Agreement',
  'Lease Agreement',
  'Settlement & Release',
] as const;

export const STATUS_LABELS: Record<CaseStatus, string> = {
  form_drafting: 'Form Drafting',
  awaiting_client: 'Awaiting Client',
  review: 'Draft Review',
  awaiting_agreement: 'Awaiting Agreement',
  payment: 'Payment',
  stamped: 'Stamped',
  dismissed: 'Dismissed',
};

export const STATUS_ORDER: CaseStatus[] = [
  'form_drafting',
  'awaiting_client',
  'review',
  'awaiting_agreement',
  'payment',
  'stamped',
];

export function statusColor(status: CaseStatus): string {
  switch (status) {
    case 'form_drafting':
      return 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200';
    case 'awaiting_client':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200';
    case 'review':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200';
    case 'awaiting_agreement':
      return 'bg-olive-100 text-olive-800 dark:bg-olive-900/50 dark:text-olive-200';
    case 'payment':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200';
    case 'stamped':
      return 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200';
    case 'dismissed':
      return 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300';
    default:
      return 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200';
  }
}
