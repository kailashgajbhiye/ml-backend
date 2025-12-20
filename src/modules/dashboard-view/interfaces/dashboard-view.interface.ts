export interface DashboardViewRow {
  training_id: number;
  trainer_name: string;
  trainer_phone: string;
  subject_name: string;
  village: string;
  block: string;
  district: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  address_line: string;
  start_date: Date;
  end_date: Date;
  status: string;
  max_participants: number;
  actual_participants: number;
  total_participants: number;
  participant_names: string;
  educations: string;
  castes: string;
  categories: string;
  attendance_statuses: string;
  participant_images: string[];
  training_center_photos: string[];
  participant_training_photos: string[];
}

export interface DashboardViewResponse {
  data: DashboardViewRow[];
  total: number;
  filters: any;
  generated_at: Date;
}