export interface Trainer {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  bio?: string;
  profile_image_url?: string;
  created_at: Date;
  
}

export interface TrainerWithStats extends Trainer {
  total_trainings: number;
  total_participants: number;
}