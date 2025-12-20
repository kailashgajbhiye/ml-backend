import { TrainingStatus } from '../dto/training.dto';

export interface Training {
  id: number;
  trainer_id: number;
  subject_id: number;
  location_id: number;
  start_date: Date | string;  
  end_date?: Date | string;
  max_participants: number;
  actual_participants: number;
  status: TrainingStatus;
  created_at: Date;
}

export interface TrainingWithDetails extends Training {
  trainer_name: string;
  subject_name: string;
  location_details: {
    village?: string;
    block?: string;
    district?: string;
    state?: string;
    latitude?: number;
    longitude?: number;
    address_line?: string;
  };
  total_participants: number;
}

export interface TrainingWithNames extends Training {
  trainer_name?: string;
  subject_name?: string;
  location_details: {
    village?: string;
    block?: string;
    district?: string;
    state?: string;
    latitude?: number;
    longitude?: number;
    address_line?: string;
  };
  total_participants: number;
}