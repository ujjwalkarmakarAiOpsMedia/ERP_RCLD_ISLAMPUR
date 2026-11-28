import mongoose, { Schema, type Model } from "mongoose";

const loginAttemptSchema = new Schema({
  key: { type: String, required: true, unique: true },
  failures: { type: Number, default: 0 },
  windowStartedAt: { type: Date, required: true },
  lockedUntil: { type: Date },
  expiresAt: { type: Date, required: true, expires: 0 }
}, { timestamps: true });

const LoginAttempt = (mongoose.models.LoginAttempt as Model<any>) || mongoose.model("LoginAttempt", loginAttemptSchema);
export default LoginAttempt;
