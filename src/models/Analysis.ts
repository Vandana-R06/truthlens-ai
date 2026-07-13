import { Schema, model, models, Types } from "mongoose";

export type AnalysisType = "generated" | "detected";
export type AnalysisVerdict = "fake" | "real" | "uncertain" | null;

export interface IAnalysis {
  _id: string;
  user: Types.ObjectId | string;
  type: AnalysisType;
  headline: string;
  content: string;
  category: string;
  tone?: string;
  length?: string;
  verdict: AnalysisVerdict;
  confidence: number; // 0-100
  reasons: string[];
  suspiciousPhrases: string[];
  explanation: string;
  bookmarked: boolean;
  createdAt: Date;
}

const AnalysisSchema = new Schema<IAnalysis>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["generated", "detected"], required: true },
    headline: { type: String, required: true },
    content: { type: String, required: true },
    category: { type: String, default: "General" },
    tone: { type: String },
    length: { type: String },
    verdict: { type: String, enum: ["fake", "real", "uncertain", null], default: null },
    confidence: { type: Number, default: 0 },
    reasons: { type: [String], default: [] },
    suspiciousPhrases: { type: [String], default: [] },
    explanation: { type: String, default: "" },
    bookmarked: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

AnalysisSchema.index({ user: 1, createdAt: -1 });

export default models.Analysis || model<IAnalysis>("Analysis", AnalysisSchema);
