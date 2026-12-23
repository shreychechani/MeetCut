import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  email: { type: String, required: true },
  otp: { type: String, required: true },
  // A code sent for one job can't be used for the other
  purpose: { type: String, enum: ['signup', 'reset'], required: true },
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now, expires: 600 } // auto-delete after 10 minutes
});

const Otp = mongoose.model('Otp', otpSchema);

export default Otp;
