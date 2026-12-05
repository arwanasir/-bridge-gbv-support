export type Need = 'health' | 'psychosocial' | 'legal' | 'safety'
export type Status = 'sent' | 'received' | 'contacted' | 'completed'
export type Urgency = 'normal' | 'urgent'
export type ContactMethod = 'sms' | 'call' | 'none'
export type ContactTime = 'morning' | 'afternoon' | 'evening'

export const NEEDS: Need[] = ['health', 'psychosocial', 'legal', 'safety']
export const STATUSES: Status[] = ['sent', 'received', 'contacted', 'completed']

export type LocalText = { en: string; am?: string; om?: string }

export interface Service {
  id: string
  type: Need
  name: LocalText
  area: LocalText
  hours: LocalText
  phone: string
  lastVerified: string
}

export interface CreateRequestBody {
  needs: Need[]
  urgency: Urgency
  serviceId: string | null
  contactMethod: ContactMethod
  contactTime: ContactTime | null
  phone: string
  consent: true
}

export interface CreateRequestResult {
  code: string
  status: Status
}

export interface RequestProgress {
  code: string
  status: Status
  createdAt: string
  history: { status: Status; at: string }[]
}

export interface DashboardRequest {
  code: string
  needs: Need[]
  urgency: Urgency
  serviceId: string | null
  serviceName: LocalText | null
  contactMethod: ContactMethod
  contactTime: ContactTime | null
  phone: string
  status: Status
  createdAt: string
}

export interface DashboardStats {
  total: number
  byStatus: Record<Status, number>
  byNeed: Record<Need, number>
}
