export enum DecisionStatus {
  ACTIVE = "ACTIVE",
  DECIDED = "DECIDED",
}

export enum AccessControl {
  PRIVATE = "PRIVATE",
  SHARED = "SHARED",
  PUBLIC = "PUBLIC",
}

export enum VotingMethod {
  MAJORITY = "MAJORITY",
  RANKED = "RANKED",
  MULTIPLIER = "MULTIPLIER", // Weighted by role/conviction
}

export interface OptionAnalysis {
  option: string;
  pros: string[];
  cons: string[];
}

export interface FactorComparison {
  factor: string; // e.g., Cost, Time, Effort, Satisfaction, Longevity
  scores: Record<string, number>; // optionName -> score (1-10)
}

export interface SwotQuadrant {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface RiskBenefitPair {
  keyItem: string;
  benefit: string;
  risk: string;
  mitigation: string;
}

export interface DecisionInsight {
  prosCons: OptionAnalysis[];
  comparisonTable: FactorComparison[];
  swot: Record<string, SwotQuadrant>; // optionName -> SWOT
  risksBenefits: RiskBenefitPair[];
  recommendation: {
    recommendedOption: string;
    confidenceScore: number; // 0-100
    tradeoffsSummary: string;
    implementationSteps: string[];
  };
}

export interface Decision {
  id: string;
  title: string;
  category: string;
  status: DecisionStatus;
  options: string[];
  insights?: DecisionInsight;
  createdAt: string;
  finalChoice?: string;
}

export interface ChatMessage {
  id: string;
  sender: {
    name: string;
    role: "user" | "colleague" | "family" | "ai_assistant";
    avatar?: string;
  };
  text: string;
  media?: {
    type: "image" | "video" | "voice" | "document";
    url: string;
    name?: string;
    size?: string;
    duration?: string; // For voice
    streamBitrate?: string; // For adaptive video
  };
  encrypted?: boolean;
  encryptionKeyId?: string;
  suggestions?: string[];
  smartSummary?: string;
  isAiResponse?: boolean;
  timestamp: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface TeamPoll {
  id: string;
  question: string;
  options: PollOption[];
  votingMethod: VotingMethod;
  votedUsers: Record<string, string>; // user -> optionId
  voterWeights?: Record<string, number>; // user -> weight
  createdAt: string;
  status: "open" | "closed";
}

export interface SecureFile {
  id: string;
  name: string;
  size: string;
  mimeType: string;
  icon: string;
  uploadedAt: string;
  accessControl: AccessControl;
  owner: string;
}
