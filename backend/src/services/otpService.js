import crypto from 'crypto';
import Otp from '../models/Otp.js';

const LIFETIME_MS = 10 * 60 * 1000;
const MAX_TRIES = 5;

// Replaces any earlier code for this email and purpose
export async function createOtp(email, purpose) {
  const otp = crypto.randomInt(100000, 1000000).toString();
  await Otp.deleteMany({ email, purpose });
  await Otp.create({ email, purpose, otp });
  return otp;
}

// Checks a code and uses it up. Returns an error message, or null when the code is right.
export async function useOtp(email, purpose, code) {
  // Count the try before comparing, so guesses sent at the same time all count
  const record = await Otp.findOneAndUpdate(
    { email, purpose, attempts: { $lt: MAX_TRIES }, createdAt: { $gt: new Date(Date.now() - LIFETIME_MS) } },
    { $inc: { attempts: 1 } }
  );
  if (!record) return 'This code has expired or had too many wrong tries. Please request a new one.';

  const given = Buffer.from(String(code));
  const expected = Buffer.from(record.otp);
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return 'Invalid OTP. Please check and try again.';
  }

  // Only one request can delete the code, so it works once
  const used = await Otp.findOneAndDelete({ _id: record._id });
  return used ? null : 'This code has already been used. Please request a new one.';
}
