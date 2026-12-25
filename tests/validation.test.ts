import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getTodayIsoDate,
  isValidIsoDate,
  isValidPhoneNumber,
  reservationSchema,
  reservationStatusUpdateSchema,
} from '../src/lib/validation/reservation';
import { contactSchema } from '../src/lib/validation/contact';
import { isValidUuid } from '../src/lib/utils';

function getFutureIsoDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

describe('Reservation Validation', () => {
  const validPayload = {
    customer_name: 'Elena Rostova',
    email: 'ELENA@EXAMPLE.COM',
    phone: '+44 20 7946 0958',
    booking_date: getFutureIsoDate(5),
    booking_time: '19:30',
    guests: 4,
    special_requests: 'Corner table near window if possible.',
  };

  it('accepts a valid future reservation and normalizes email', () => {
    const result = reservationSchema.safeParse(validPayload);
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.email, 'elena@example.com');
      assert.equal(result.data.guests, 4);
    }
  });

  it('rejects past reservation dates', () => {
    const result = reservationSchema.safeParse({
      ...validPayload,
      booking_date: '2020-01-15',
    });
    assert.equal(result.success, false);
  });

  it('accepts today as a valid reservation date', () => {
    const result = reservationSchema.safeParse({
      ...validPayload,
      booking_date: getTodayIsoDate(),
    });
    assert.equal(result.success, true);
  });

  it('rejects invalid calendar dates', () => {
    assert.equal(isValidIsoDate('2026-02-30'), false);
    assert.equal(isValidIsoDate('not-a-date'), false);
    assert.equal(isValidIsoDate('2026-12-25'), true);
  });

  it('rejects invalid guest counts (0, negative, decimal, >12)', () => {
    for (const badGuests of [0, -2, 2.5, 13, 50]) {
      const result = reservationSchema.safeParse({
        ...validPayload,
        guests: badGuests,
      });
      assert.equal(result.success, false, `Expected guests=${badGuests} to fail`);
    }
  });

  it('validates international phone formats and rejects invalid values', () => {
    assert.equal(isValidPhoneNumber('+1 (212) 555-0194'), true);
    assert.equal(isValidPhoneNumber('+33 1 42 68 53 00'), true);
    assert.equal(isValidPhoneNumber('12345'), false);
    assert.equal(isValidPhoneNumber('call me maybe'), false);
    assert.equal(isValidPhoneNumber('12345678901234567890'), false);
  });

  it('rejects invalid email addresses', () => {
    const result = reservationSchema.safeParse({
      ...validPayload,
      email: 'not-an-email',
    });
    assert.equal(result.success, false);
  });

  it('rejects unavailable booking times', () => {
    const result = reservationSchema.safeParse({
      ...validPayload,
      booking_time: '03:00',
    });
    assert.equal(result.success, false);
  });

  it('rejects spam honeypot submissions', () => {
    const result = reservationSchema.safeParse({
      ...validPayload,
      website: 'https://spam.example',
    });
    assert.equal(result.success, false);
  });

  it('strips unexpected status field from public reservation input', () => {
    const result = reservationSchema.safeParse({
      ...validPayload,
      status: 'confirmed',
    });
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal('status' in result.data, false);
    }
  });

  it('validates allowed admin status transitions', () => {
    assert.equal(reservationStatusUpdateSchema.safeParse({ status: 'pending' }).success, true);
    assert.equal(reservationStatusUpdateSchema.safeParse({ status: 'confirmed' }).success, true);
    assert.equal(reservationStatusUpdateSchema.safeParse({ status: 'cancelled' }).success, true);
    assert.equal(reservationStatusUpdateSchema.safeParse({ status: 'approved' }).success, false);
  });
});

describe('Contact Validation', () => {
  it('accepts valid contact inquiry', () => {
    const result = contactSchema.safeParse({
      name: 'Marcus Chen',
      email: 'MARCUS@Example.com',
      subject: 'Private Salon Dinner',
      message: 'We would love to inquire about hosting a private anniversary dinner for ten guests.',
    });
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.email, 'marcus@example.com');
    }
  });

  it('rejects short message bodies and invalid emails', () => {
    const shortMsg = contactSchema.safeParse({
      name: 'Marcus Chen',
      email: 'marcus@example.com',
      subject: 'Hi',
      message: 'Too short',
    });
    assert.equal(shortMsg.success, false);

    const badEmail = contactSchema.safeParse({
      name: 'Marcus Chen',
      email: 'invalid',
      subject: 'Question',
      message: 'This is a valid longer inquiry message.',
    });
    assert.equal(badEmail.success, false);
  });
});

describe('Utility Guards', () => {
  it('validates UUIDs strictly', () => {
    assert.equal(isValidUuid('550e8400-e29b-41d4-a716-446655440000'), true);
    assert.equal(isValidUuid('not-a-uuid'), false);
    assert.equal(isValidUuid('1; drop table reservations;'), false);
  });
});
