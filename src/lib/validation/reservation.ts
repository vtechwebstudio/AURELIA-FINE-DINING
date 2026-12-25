import { z } from 'zod';

export const ALLOWED_TIME_SLOTS = [
  // Lunch service
  '12:00',
  '12:30',
  '13:00',
  '13:30',
  '14:00',
  // Dinner service
  '18:00',
  '18:30',
  '19:00',
  '19:30',
  '20:00',
  '20:30',
  '21:00',
  '21:30',
] as const;

export const RESERVATION_STATUSES = ['pending', 'confirmed', 'cancelled'] as const;

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const PHONE_ALLOWED_REGEX = /^[0-9+\-\s().]+$/;

export function isValidPhoneNumber(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 7 || trimmed.length > 30) return false;
  if (!PHONE_ALLOWED_REGEX.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export const reservationSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(120, 'Name must be 120 characters or fewer.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(254, 'Email address is too long.'),
  phone: z
    .string()
    .trim()
    .refine(isValidPhoneNumber, 'Please enter a valid phone number (7–15 digits).'),
  booking_date: z
    .string()
    .trim()
    .refine(isValidIsoDate, 'Please select a valid reservation date.')
    .refine((value) => value >= getTodayIsoDate(), 'Reservation date cannot be in the past.'),
  booking_time: z.enum(ALLOWED_TIME_SLOTS, {
    errorMap: () => ({ message: 'Please select an available dining time.' }),
  }),
  guests: z.coerce
    .number()
    .int('Number of guests must be a whole number.')
    .min(1, 'Minimum party size is 1 guest.')
    .max(12, 'For parties larger than 12, please contact our private dining team.'),
  special_requests: z
    .string()
    .trim()
    .max(1000, 'Special requests must be 1,000 characters or fewer.')
    .optional()
    .default(''),
  idempotency_key: z
    .string()
    .trim()
    .min(12)
    .max(128)
    .optional(),
  // Honeypot anti-spam field — must remain empty for real visitors
  website: z.string().max(0, 'Invalid submission.').optional().default(''),
});

export type ReservationInput = z.infer<typeof reservationSchema>;

export const reservationStatusUpdateSchema = z.object({
  status: z.enum(RESERVATION_STATUSES, {
    errorMap: () => ({ message: 'Status must be pending, confirmed, or cancelled.' }),
  }),
});
