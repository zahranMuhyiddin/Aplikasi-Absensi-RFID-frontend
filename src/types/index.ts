/**
 * Types for IoT School Attendance Management System
 */

export type UserRole = 'administrator' | 'teacher' | 'student' | 'headmaster';

export interface User {
  id: number;
  username: string;
  full_name: string;
  role: UserRole;
  photo?: string;
}

export interface Student {
  id: number;
  nis: string;
  full_name: string;
  gender: 'L' | 'P';
  birth_date: string;
  address: string;
  class_id?: number;
  class_name?: string;
  rfid_uid?: string;
  status: 'active' | 'inactive' | 'graduated';
}

export interface Teacher {
  id: number;
  nip: string;
  full_name: string;
  gender: 'L' | 'P';
  phone: string;
  email: string;
  subject_id?: number;
  subject_name?: string;
  photo?: string;
  status: 'active' | 'inactive';
}

export interface Class {
  id: number;
  class_name: string;
  grade: string;
  homeroom_teacher_id?: number;
  homeroom_teacher?: string;
  student_count: number;
  academic_year_id?: number;
  academic_year?: string;
}

export interface Subject {
  id: number;
  subject_code: string;
  subject_name: string;
  description?: string;
}

export interface RFIDCard {
  id: number;
  uid: string;
  owner_id?: number;
  owner_name?: string;
  status: 'active' | 'inactive' | 'lost';
}

export interface ReaderDevice {
  id: number;
  device_name: string;
  location: string;
  ip_address?: string;
  mac_address?: string;
  firmware_version?: string;
  wifi_ssid?: string;
  rssi?: number;
  last_heartbeat?: string;
  last_scan?: string;
  status: 'online' | 'offline' | 'maintenance';
}

export interface Attendance {
  id: number;
  student_id: number;
  student_name: string;
  class_name: string;
  date: string;
  check_in?: string;
  check_out?: string;
  status: 'present' | 'late' | 'permission' | 'sick' | 'absent';
  verification_method: 'rfid' | 'manual';
  notes?: string;
}

export interface AttendanceLog {
  id: number;
  uid: string;
  reader_name?: string;
  scan_time: string;
  status: 'SUCCESS' | 'UNKNOWN_CARD' | 'DUPLICATE_SCAN' | 'INVALID_READER' | 'DEVICE_OFFLINE' | 'FAILED';
  message?: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: number;
  user: string;
  module: string;
  action: string;
  created_at: string;
}

export interface SystemSettings {
  school_name: string;
  timezone: string;
  attendance_start: string;
  attendance_end: string;
  late_tolerance: number;
  heartbeat_interval: number;
}
