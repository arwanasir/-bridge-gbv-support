export const NEEDS = ['health', 'psychosocial', 'legal', 'safety'] as const;
export const STATUSES = ['sent', 'received', 'contacted', 'completed'] as const;

export type Need = (typeof NEEDS)[number];
export type Status = (typeof STATUSES)[number];
