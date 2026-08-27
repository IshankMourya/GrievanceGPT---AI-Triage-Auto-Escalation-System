export interface Department {
  id: string;
  name_en: string;
  name_hi?: string;
  code: string;
}

export interface Attachment {
  id: string;
  file_name: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
}

export interface StatusHistory {
  id: string;
  old_status?: string;
  new_status: string;
  changed_by?: string;
  notes?: string;
  changed_at: string;
}

export interface Grievance {
  id: string;
  registration_number: string;
  user_id: string;
  department_id?: string;
  department?: Department;
  subject: string;
  description: string;
  formal_draft?: string;
  status: 'Pending' | 'Assigned' | 'In Progress' | 'Resolved' | 'Escalated';
  language: string;
  filed_date: string;
  expected_resolution_date: string;
  resolved_date?: string;
  escalated_date?: string;
  escalation_reason?: string;
  escalation_letter?: string;
  attachments: Attachment[];
  history: StatusHistory[];
}

export interface AIClassificationResult {
  department_id?: string;
  department_code: string;
  department_name: string;
  confidence_score: number;
  reasoning: string;
  keywords: string[];
}
