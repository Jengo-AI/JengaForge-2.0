export type ToolId =
  | "overview"
  | "thumbnailsafi"
  | "workflowstacks"
  | "promptsoko"
  | "safarilearn"
  | "jengaprompts"
  | "vizprompts"
  | "jengacontext"
  | "vibeshare"
  | "bookshare"
  | "jengaui"
  | "bunifuagent"
  | "datamambo"
  | "kahawapay"
  | "postiflow";

export type BuildStatus = "Live" | "Shipped" | "Building";

export type CreatorStage = "Build" | "Connect & Ship" | "Grow & Get Paid";

export interface ToolMeta {
  id: ToolId;
  index: string;
  name: string;
  tagline: string;
  description: string;
  stage: CreatorStage;
  status: BuildStatus;
  pro?: boolean;
}

export interface PromptListing {
  id: string;
  authorId?: string;
  title: string;
  category: "Agent Skills" | "System Prompts" | "Visual Workflows" | "Coding";
  author: string;
  priceKes: number;
  priceUsd: number;
  sales: number;
  summary: string;
  promptTemplate: string;
  owned?: boolean;
}

export interface SafariLesson {
  id: string;
  track: "Beginner" | "Intermediate" | "Pro";
  number: string;
  title: string;
  duration: string;
  summary: string;
  keyTakeaways: string[];
  practicePrompt: string;
}

export interface ContextBlock {
  id: string;
  title: string;
  kind: "System Rules" | "Domain Docs" | "Few-Shot" | "Constraints";
  weight: "Critical" | "High" | "Supporting";
  enabled: boolean;
  content: string;
  order?: number;
}

export interface VibeProject {
  id: string;
  authorId?: string;
  title: string;
  creator: string;
  handle: string;
  city: string;
  stack: "Gemini" | "Next/Vite" | "Agents" | "Hardware";
  summary: string;
  demoUrl: string;
  image?: string;
  upvotes: number;
  upvoted?: boolean;
  createdAt: string;
  comments: Array<{ id: string; author: string; text: string; time: string }>;
}

export interface PhysicalBook {
  id: string;
  ownerId?: string;
  title: string;
  author: string;
  category: "AI & Systems" | "Design" | "Business" | "Fiction";
  owner: string;
  hub:
    | "Nairobi · Kilimani"
    | "Nairobi · Westlands"
    | "Nairobi · CBD"
    | "Mombasa"
    | "Kisumu";
  condition: "Mint" | "Good" | "Well-Read";
  available: boolean;
  borrowerId?: string;
  borrower?: string;
  notes: string;
  coverImage?: string;
}

export interface ChannelMetric {
  id: string;
  platform: "X / Twitter" | "LinkedIn" | "TikTok" | "YouTube" | "Instagram";
  followers: number;
  impressions: number;
  engagementRate: number;
  clicks: number;
  conversions: number;
}

export interface PaymentLink {
  id: string;
  title: string;
  type: "Tip / Kahawa" | "Skill Pack" | "Workshop" | "Retainer";
  amountKes: number;
  amountUsd: number;
  rail: "M-Pesa + Card" | "M-Pesa STK" | "Card / Apple Pay";
  active: boolean;
  paymentsCount: number;
}

export interface LedgerEntry {
  id: string;
  date: string;
  description: string;
  payer: string;
  method: "M-Pesa" | "Card" | "PromptSoko";
  amountKes: number;
  status: "Simulated";
}

export interface FunnelItem {
  id: string;
  title: string;
  stage: "Idea" | "Drafting" | "Channel Ready" | "Shipped";
  channels: string[];
  scheduledFor: string;
  coreCopy: string;
}

export type WorkspaceId = Exclude<ToolId, "overview">;
