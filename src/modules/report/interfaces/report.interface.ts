import { ReportType, ExportFormat } from '../dto/report.dto';

export interface ReportResponse {
  type: ReportType;
  data: any[];
  total: number;
  filters: any;
  generated_at: Date;
  export_format?: ExportFormat;
}

export interface TrainingReport {
  id: number;
  trainer_name: string;
  subject_name: string;
  location_details: {
    village?: string;
    block?: string;
    district?: string;
    state?: string;
  };
  start_date: Date;
  end_date?: Date;
  status: string;
  total_participants: number;
  actual_participants: number;
  max_participants: number;
}

export interface ParticipantReport {
  id: number;
  training_id: number;
  training_details: {
    trainer_name: string;
    subject_name: string;
    location_details: {
      village?: string;
      block?: string;
      district?: string;
      state?: string;
    };
    start_date: Date;
  };
  name: string;
  phone?: string;
  age?: number;
  caste?: string;
  education?: string;
  category?: string;
  attendance_status: string;
  created_at: Date;
}