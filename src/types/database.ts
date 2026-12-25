export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Reservation {
  id: string;
  customer_name: string;
  email: string;
  phone: string;
  booking_date: string; // YYYY-MM-DD
  booking_time: string; // HH:MM:SS or HH:MM
  guests: number;
  special_requests: string;
  status: ReservationStatus;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
}

export interface AdminUser {
  user_id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'super_admin';
  created_at: string;
}

export interface DashboardOverview {
  totalReservations: number;
  pendingReservations: number;
  confirmedReservations: number;
  cancelledReservations: number;
  totalContactMessages: number;
}

export type MenuCategory = 'Starters' | 'Main Courses' | 'Desserts' | 'Beverages';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  price: number;
  image: string;
  imageAlt: string;
  dietaryTags?: string[];
  featured?: boolean;
  pairingNote?: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  origin: string;
  occasion: string;
}
