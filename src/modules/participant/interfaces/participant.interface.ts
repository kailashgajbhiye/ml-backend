import { AttendanceStatus } from '../dto/participant.dto';

export interface Participant {
  id: number;
  training_id: number;
  training: string;
  name: string;
  phone?: string;
  age?: number;
  caste?: string;
  education?: string;
  category?: string;
  profile_image_url?: string;
  attendance_status: AttendanceStatus;
  created_at: Date;
}

export interface ParticipantWithTrainingDetails extends Participant {
  training_details: {
    trainer_name: string;
    subject_name: string;
    location_details: {
      village?: string;
      block?: string;
      district?: string;
      state?: string;
      latitude?: number;
      longitude?: number;
    };
    start_date: Date;
  };
}
