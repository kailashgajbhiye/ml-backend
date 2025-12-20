export interface AdminUser {
  id: number;
  username: string;
  password_hash: string;
  email: string;
  name: string;
  created_at: Date;
  last_login?: Date;
  is_active: boolean;
}