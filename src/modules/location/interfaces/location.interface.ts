export interface Location {
  id: number;
  village?: string;
  block?: string;
  district?: string;
  state?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  address_line?: string;
  district_cd?: number;
  block_cd?: number;
  created_at: Date;
}

export interface LocationWithStats extends Location {
  total_trainings: number;
}