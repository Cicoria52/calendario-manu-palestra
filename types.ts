
export type LessonType = 'Pilates' | 'Personal Training' | 'Yoga' | 'Altro';

export interface LessonSlot {
  id: string;
  date: string; // ISO String (YYYY-MM-DD)
  startTime: string; // HH:mm
  title: string;
  isBooked: boolean;
  bookedBy?: string;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  CLIENT = 'CLIENT'
}
