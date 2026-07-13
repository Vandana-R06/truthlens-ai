import mongoose, { Schema, model, models } from "mongoose";

export interface IUser {
  _id: string;
  name: string;
  email: string;
  passwordHash?: string;
  provider: "credentials" | "google";
  avatarUrl?: string;
  theme: "light" | "dark";
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, select: false },
    provider: {
      type: String,
      enum: ["credentials", "google"],
      default: "credentials",
    },
    avatarUrl: { type: String },
    theme: { type: String, enum: ["light", "dark"], default: "dark" },
  },
  { timestamps: true }
);

export default models.User || model<IUser>("User", UserSchema);
export type { IUser as UserType };
void mongoose;
