export type NavSection =
  | "dashboard"
  | "leads"
  | "campaigns"
  | "followups"
  | "reports"
  | "team"
  | "settings";

export type LeadStatus =
  | "New"
  | "Incoming"
  | "Outgoing"
  | "Follow-up"
  | "Missed"
  | "Qualified"
  | "Won"
  | "Lost";

export type LeadSource =
  | "WhatsApp"
  | "Instagram Ad"
  | "Website"
  | "Referral"
  | "Phone Call"
  | "Email";

export type IndustryVertical =
  | "Real Estate"
  | "Education"
  | "Retail"
  | "Automotive"
  | "Healthcare"
  | "Finance"
  | "Other";

export type CampaignChannel = "whatsapp" | "push" | "email" | "in-app";

export type CampaignStatus = "Active" | "Scheduled" | "Completed" | "Paused" | "Draft";

export type CallDirection = "incoming" | "outgoing" | "rejected" | "missed";

export type FollowUpStatus = "upcoming" | "missed" | "completed";

export type FollowUpPriority = "high" | "medium" | "low";

export type TeamRole = "Admin" | "Sales Manager" | "Senior Executive" | "Executive";

export type MemberPresence = "online" | "busy" | "offline";

export interface LeadActivity {
  id: string;
  type: "note" | "call" | "whatsapp" | "email" | "status" | "followup" | "system";
  title: string;
  detail: string;
  timestamp: string;
  actor: string;
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  city: string;
  status: LeadStatus;
  source: LeadSource;
  industry: IndustryVertical;
  value: number; // INR deal value
  assigneeId: string;
  tags: string[];
  notes: string;
  createdAt: string;
  lastContactedAt: string;
  activities: LeadActivity[];
}

export interface Campaign {
  id: string;
  name: string;
  channel: CampaignChannel;
  status: CampaignStatus;
  audience: string;
  audienceCount: number;
  templateTitle?: string;
  message: string;
  ctaLabel?: string;
  sent: number;
  delivered: number;
  opened: number;
  replied: number;
  conversions: number;
  scheduledAt?: string;
  createdAt: string;
  createdBy: string;
}

export interface FollowUp {
  id: string;
  leadId: string;
  leadName: string;
  company: string;
  phone: string;
  assigneeId: string;
  title: string;
  channel: "call" | "whatsapp" | "email" | "meeting";
  dueAt: string; // ISO string
  status: FollowUpStatus;
  priority: FollowUpPriority;
  note: string;
  completedAt?: string;
  outcome?: string;
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  action: string;
  channel: CampaignChannel | "call" | "system";
  enabled: boolean;
  runs: number;
  conversionLift: string;
  lastTriggeredAt?: string;
}

export interface CallLog {
  id: string;
  leadId?: string;
  contactName: string;
  phone: string;
  direction: CallDirection;
  durationSec: number;
  agentId: string;
  timestamp: string;
  note: string;
}

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  email: string;
  phone: string;
  role: TeamRole;
  presence: MemberPresence;
  avatarColor: string;
  callsMade: number;
  followUpsDone: number;
  dealsWon: number;
  revenueWon: number;
  monthlyTarget: number;
  conversionRate: number;
  avgResponseMin: number;
}

export interface CrmNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  category: "lead" | "campaign" | "followup" | "team" | "system";
}

export interface IntegrationConfig {
  id: string;
  name: string;
  provider: string;
  description: string;
  connected: boolean;
  endpoint: string;
  apiKeyHint: string;
  lastSyncedAt: string;
}

export interface UserProfile {
  name: string;
  initials: string;
  role: string;
  company: string;
  email: string;
  phone: string;
  defaultIndustry: IndustryVertical;
  currencySymbol: string;
}

export interface DailyLeadPoint {
  day: string;
  label: string;
  leads: number;
  converted: number;
}
