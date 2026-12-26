export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  access: string;
  refresh: string;
  token?: string;
  username: string;
  full_name: string;
  role?: string;
  roles?: string[];
  user_type?: string;
  is_teacher?: boolean;
  is_class_teacher?: boolean;
  is_department_head?: boolean;
  is_librarian?: boolean;
  is_warden?: boolean;
  is_driver?: boolean;
  is_admin?: boolean;
  can_view_all?: boolean;
  can_create?: boolean;
  must_reset_password?: boolean;
  add_security?: boolean;
  can_upload_asset_images?: boolean;
  last_login?: string;
  message?: string;
}
