import { rateLimit, ipKeyGenerator } from 'express-rate-limit';

const MINUTE = 60 * 1000;
const email = (req) => String(req.body?.email || '').toLowerCase().trim();

const limiter = (options) => rateLimit({
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many tries. Please wait a while and try again.' },
  ...options,
});

// Wrong passwords: 10 per person and email in 15 minutes. Successful logins don't count.
export const loginLimit = limiter({
  windowMs: 15 * MINUTE,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${email(req)}`,
});

// Everything on the auth routes that isn't a normal page load, per person
export const authLimit = limiter({ windowMs: 15 * MINUTE, limit: 60 });

// Codes sent to one email address, whoever asks for them
export const sendCodeLimit = limiter({ windowMs: 60 * MINUTE, limit: 8, keyGenerator: email });
