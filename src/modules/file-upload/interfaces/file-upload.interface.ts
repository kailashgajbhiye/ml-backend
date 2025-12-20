export interface FileUploadResponse {
  file_url: string;
  file_name: string;
  file_size: number;
  file_type: string;
  reference_id?: number;
  type?: string;
  uploaded_at: Date;
}

export interface FileUploadConfig {
  maxFileSize: number; // in bytes (e.g., 5MB = 5 * 1024 * 1024)
  allowedMimeTypes: string[];
  uploadPath: string;
  maxFiles: number;
}