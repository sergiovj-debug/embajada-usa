export type Language = 'es' | 'en';

export interface SiteSettings {
  mission_info: {
    name_es: string;
    name_en: string;
    section_es: string;
    section_en: string;
    address: string;
    neighborhood: string;
    timezone: string;
    jurisdiction_es: string;
    jurisdiction_en: string;
    hours_es: string;
    hours_en: string;
    email: string;
    phone: string;
    emergency_phone: string;
    emergency_note_es: string;
    emergency_note_en: string;
    currency: string;
    accepted_payments_es: string;
    accepted_payments_en: string;
    mailing_carrier_es: string;
    mailing_carrier_en: string;
  };
  legal_disclaimer: {
    text_es: string;
    text_en: string;
  };
  hero_stats?: {
    coverage_states: number;
    mission_city: string;
    response_mode_es: string;
    response_mode_en: string;
  };
}

export interface Announcement {
  id: number;
  title_es: string;
  title_en: string;
  body_es: string;
  body_en: string;
  type: 'info' | 'warning' | 'urgent' | 'mobile_consulate';
  link_url: string | null;
  link_label_es: string | null;
  link_label_en: string | null;
  is_active: boolean;
  priority: number;
}

export interface ProcedureCategory {
  id: number;
  slug: string;
  name_es: string;
  name_en: string;
  description_es: string | null;
  description_en: string | null;
  icon: string;
  accent_color: string;
  sort_order: number;
  is_active: boolean;
  active_procedures_count?: number;
  procedures_count?: number;
}

export interface LegalBasis {
  id: number;
  code: string;
  jurisdiction: 'venezuela' | 'usa' | 'international';
  title_es: string;
  title_en: string;
  citation_es: string | null;
  citation_en: string | null;
  summary_es: string;
  summary_en: string;
  official_url: string | null;
  is_active: boolean;
  sort_order: number;
  procedures_count?: number;
}

export interface ProcedureRequirement {
  id?: number;
  title_es: string;
  title_en: string;
  description_es: string | null;
  description_en: string | null;
  is_mandatory: boolean;
  condition_label_es: string | null;
  condition_label_en: string | null;
  accepted_formats: string | null;
  max_size_mb: number;
  is_active: boolean;
  sort_order?: number;
}

export interface Faq {
  id: number;
  procedure_id: number | null;
  category_slug: string | null;
  question_es: string;
  question_en: string;
  answer_es: string;
  answer_en: string;
  sort_order: number;
  is_active: boolean;
  is_featured: boolean;
  procedure?: {
    id: number;
    slug?: string;
    title_es: string;
    title_en: string;
  } | null;
}

export interface Procedure {
  id: number;
  category_id: number;
  slug: string;
  title_es: string;
  title_en: string;
  short_description_es: string;
  short_description_en: string;
  full_content_es: string;
  full_content_en: string;
  important_notes_es: string | null;
  important_notes_en: string | null;
  status: 'available' | 'external_online' | 'coming_soon' | 'suspended';
  is_active: boolean;
  requires_appointment: boolean;
  requires_consular_registration: boolean;
  is_free: boolean;
  fee_usd: string | number | null;
  fee_notes_es: string | null;
  fee_notes_en: string | null;
  processing_time_es: string | null;
  processing_time_en: string | null;
  delivery_method: 'in_person' | 'mail' | 'online' | 'hybrid';
  external_url: string | null;
  external_label_es: string | null;
  external_label_en: string | null;
  internal_route: string | null;
  icon: string;
  sort_order: number;
  category?: ProcedureCategory;
  active_requirements?: ProcedureRequirement[];
  requirements?: ProcedureRequirement[];
  legal_bases?: LegalBasis[];
  active_faqs?: Faq[];
  faqs?: Faq[];
  requirements_count?: number;
  faqs_count?: number;
  legal_bases_count?: number;
}

export interface BootstrapPayload {
  settings: SiteSettings;
  announcements: Announcement[];
  categories: ProcedureCategory[];
  featured_faqs: Faq[];
  stats: {
    active_procedures: number;
    appointment_procedures: number;
    legal_bases: number;
    coverage_states: number;
  };
}

export interface AvailabilitySlot {
  start_time: string;
  end_time: string;
  start_iso: string;
  end_iso: string;
  capacity: number;
  booked: number;
  available: number;
}

export interface AvailabilityDay {
  date: string;
  status: 'available' | 'full' | 'holiday' | 'closed' | 'past';
  holiday_name_es?: string;
  holiday_name_en?: string;
  slots: AvailabilitySlot[];
}

export interface AppointmentRecord {
  id: number;
  confirmation_code: string;
  verification_token: string;
  procedure_id: number;
  procedure?: {
    id: number;
    slug: string;
    title_es: string;
    title_en: string;
    fee_usd: string | number | null;
    is_free: boolean;
  };
  rcu_code: string | null;
  appointment_date: string;
  start_time: string;
  end_time: string;
  timezone: string;
  user_timezone: string | null;
  applicant_first_names: string;
  applicant_last_names: string;
  applicant_email: string;
  applicant_phone: string;
  applicant_cedula: string | null;
  applicant_passport: string | null;
  status: 'confirmed' | 'checked_in' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled';
  notes: string | null;
  cancellation_reason: string | null;
  ics_url: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface CitizenUser {
  id: number;
  name: string;
  first_names: string | null;
  last_names: string | null;
  email: string;
  document_number: string | null;
  phone: string | null;
  role: string;
  email_verified: boolean;
  email_verified_at: string | null;
}

export interface CitizenRegistrationSummary {
  id: number;
  registration_code: string;
  verification_token: string;
  status: 'pending' | 'verified' | 'needs_correction' | 'archived';
  registered_at: string;
  first_names: string;
  last_names: string;
  us_city: string;
  us_state: string;
  documents_count: number;
  has_signature?: boolean;
  admin_notes: string | null;
  pdf_url: string;
}

export interface CivilRegistryApplicationSummary {
  id: number;
  type: 'birth' | 'marriage' | 'death';
  application_code: string;
  verification_token: string;
  status: string;
  subject_name: string;
  submitted_at: string;
  pdf_url: string;
  ine_pdf_url: string | null;
}

export interface CitizenProfilePayload {
  user: CitizenUser;
  consular_registration: CitizenRegistrationSummary | null;
  appointments: AppointmentRecord[];
  civil_registry_applications?: CivilRegistryApplicationSummary[];
}
