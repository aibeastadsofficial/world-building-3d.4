"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  AutomationRule,
  CallDirection,
  CallLog,
  Campaign,
  CampaignChannel,
  CampaignStatus,
  CrmNotification,
  FollowUp,
  FollowUpPriority,
  IndustryVertical,
  IntegrationConfig,
  Lead,
  LeadSource,
  LeadStatus,
  MemberPresence,
  NavSection,
  TeamMember,
  TeamRole,
  UserProfile,
} from "@/types/cronberry";
import {
  DEFAULT_PROFILE,
  INITIAL_AUTOMATIONS,
  INITIAL_CALL_LOGS,
  INITIAL_CAMPAIGNS,
  INITIAL_FOLLOWUPS,
  INITIAL_INTEGRATIONS,
  INITIAL_LEADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TEAM,
} from "@/data/cronberry-seed";

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export interface NewLeadInput {
  name: string;
  company: string;
  phone: string;
  email: string;
  city: string;
  status: LeadStatus;
  source: LeadSource;
  industry: IndustryVertical;
  value: number;
  assigneeId: string;
  tags: string[];
  notes: string;
}

export interface NewCampaignInput {
  name: string;
  channel: CampaignChannel;
  audience: string;
  audienceCount: number;
  templateTitle?: string;
  message: string;
  ctaLabel?: string;
  sendNow: boolean;
  scheduledAt?: string;
}

export interface NewFollowUpInput {
  leadId: string;
  title: string;
  channel: FollowUp["channel"];
  dueAt: string;
  priority: FollowUpPriority;
  assigneeId: string;
  note: string;
}

export interface CronberryState {
  activeNav: NavSection;
  leadFilterStatus: LeadStatus | "All";
  composerOpen: boolean;
  composerChannel: CampaignChannel;
  demoModalOpen: boolean;
  callModalOpen: boolean;
  callModalLeadId: string | null;

  profile: UserProfile;
  leads: Lead[];
  campaigns: Campaign[];
  followUps: FollowUp[];
  automations: AutomationRule[];
  callLogs: CallLog[];
  team: TeamMember[];
  notifications: CrmNotification[];
  integrations: IntegrationConfig[];

  // Navigation & UI
  setActiveNav: (nav: NavSection) => void;
  setLeadFilterStatus: (status: LeadStatus | "All") => void;
  openComposer: (channel?: CampaignChannel) => void;
  closeComposer: () => void;
  setDemoModalOpen: (open: boolean) => void;
  openCallModal: (leadId?: string | null) => void;
  closeCallModal: () => void;

  // Leads
  addLead: (input: NewLeadInput) => Lead;
  updateLead: (id: string, patch: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  addLeadActivity: (leadId: string, type: Lead["activities"][number]["type"], title: string, detail: string) => void;
  bulkAssignLeads: (leadIds: string[], assigneeId: string) => void;
  bulkUpdateLeadStatus: (leadIds: string[], status: LeadStatus) => void;

  // Campaigns
  addCampaign: (input: NewCampaignInput) => Campaign;
  updateCampaignStatus: (id: string, status: CampaignStatus) => void;
  deleteCampaign: (id: string) => void;
  duplicateCampaign: (id: string) => void;

  // Follow-ups
  addFollowUp: (input: NewFollowUpInput) => FollowUp | null;
  completeFollowUp: (id: string, outcome?: string) => void;
  rescheduleFollowUp: (id: string, dueAt: string) => void;
  deleteFollowUp: (id: string) => void;

  // Automations
  toggleAutomation: (id: string) => void;
  addAutomation: (rule: Omit<AutomationRule, "id" | "runs" | "conversionLift">) => void;

  // Calls
  logCall: (input: {
    leadId?: string;
    contactName: string;
    phone: string;
    direction: CallDirection;
    durationSec: number;
    agentId: string;
    note: string;
  }) => void;

  // Team
  addTeamMember: (member: {
    name: string;
    email: string;
    phone: string;
    role: TeamRole;
    monthlyTarget: number;
  }) => void;
  updateMemberPresence: (id: string, presence: MemberPresence) => void;
  updateMemberTarget: (id: string, monthlyTarget: number) => void;

  // Notifications
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  pushNotification: (category: CrmNotification["category"], title: string, description: string) => void;

  // Settings & Data
  updateProfile: (patch: Partial<UserProfile>) => void;
  toggleIntegration: (id: string) => void;
  updateIntegration: (id: string, endpoint: string, apiKeyHint: string) => void;
  importSnapshot: (json: string) => boolean;
  resetDemoData: () => void;
}

const AVATAR_PALETTE = ["#E91E46", "#7C3AED", "#2563EB", "#0EA5E9", "#F97316", "#16A34A", "#DB2777"];

function initialData() {
  return {
    activeNav: "dashboard" as NavSection,
    leadFilterStatus: "All" as LeadStatus | "All",
    composerOpen: false,
    composerChannel: "whatsapp" as CampaignChannel,
    demoModalOpen: false,
    callModalOpen: false,
    callModalLeadId: null,
    profile: DEFAULT_PROFILE,
    leads: INITIAL_LEADS,
    campaigns: INITIAL_CAMPAIGNS,
    followUps: INITIAL_FOLLOWUPS,
    automations: INITIAL_AUTOMATIONS,
    callLogs: INITIAL_CALL_LOGS,
    team: INITIAL_TEAM,
    notifications: INITIAL_NOTIFICATIONS,
    integrations: INITIAL_INTEGRATIONS,
  };
}

export const useCronberryStore = create<CronberryState>()(
  persist(
    (set, get) => ({
      ...initialData(),

      setActiveNav: (nav) => set({ activeNav: nav }),
      setLeadFilterStatus: (status) => set({ leadFilterStatus: status }),
      openComposer: (channel = "whatsapp") => set({ composerOpen: true, composerChannel: channel }),
      closeComposer: () => set({ composerOpen: false }),
      setDemoModalOpen: (open) => set({ demoModalOpen: open }),
      openCallModal: (leadId = null) => set({ callModalOpen: true, callModalLeadId: leadId }),
      closeCallModal: () => set({ callModalOpen: false, callModalLeadId: null }),

      addLead: (input) => {
        const now = new Date().toISOString();
        const lead: Lead = {
          id: makeId("ld"),
          ...input,
          createdAt: now,
          lastContactedAt: now,
          activities: [
            {
              id: makeId("ac"),
              type: "system",
              title: "Lead Added",
              detail: `Created via ${input.source} (${input.industry})`,
              timestamp: now,
              actor: get().profile.name,
            },
          ],
        };
        const welcomeRule = get().automations.find((a) => a.id === "aut-1" && a.enabled);
        if (welcomeRule) {
          lead.activities.unshift({
            id: makeId("ac"),
            type: "whatsapp",
            title: "Auto WhatsApp Welcome",
            detail: "Triggered by 'Instant WhatsApp Welcome on New Lead' automation",
            timestamp: now,
            actor: "Cronberry Bot",
          });
        }

        set((state) => ({
          leads: [lead, ...state.leads],
          automations: welcomeRule
            ? state.automations.map((a) =>
                a.id === "aut-1" ? { ...a, runs: a.runs + 1, lastTriggeredAt: now } : a
              )
            : state.automations,
          notifications: [
            {
              id: makeId("nt"),
              title: `New Lead — ${lead.name}`,
              description: `${lead.company} added via ${lead.source} (${state.profile.currencySymbol}${(lead.value / 1000).toFixed(0)}K).`,
              timestamp: now,
              read: false,
              category: "lead",
            },
            ...state.notifications,
          ],
        }));
        return lead;
      },

      updateLead: (id, patch) => {
        const now = new Date().toISOString();
        set((state) => ({
          leads: state.leads.map((lead) => {
            if (lead.id !== id) return lead;
            const statusChanged = patch.status && patch.status !== lead.status;
            const nextActivities = statusChanged
              ? [
                  {
                    id: makeId("ac"),
                    type: "status" as const,
                    title: `Status changed to ${patch.status}`,
                    detail: `Moved from ${lead.status} to ${patch.status}`,
                    timestamp: now,
                    actor: state.profile.name,
                  },
                  ...lead.activities,
                ]
              : lead.activities;
            return { ...lead, ...patch, lastContactedAt: now, activities: nextActivities };
          }),
        }));
      },

      deleteLead: (id) =>
        set((state) => ({
          leads: state.leads.filter((l) => l.id !== id),
          followUps: state.followUps.filter((f) => f.leadId !== id),
        })),

      addLeadActivity: (leadId, type, title, detail) => {
        const now = new Date().toISOString();
        set((state) => ({
          leads: state.leads.map((l) =>
            l.id === leadId
              ? {
                  ...l,
                  lastContactedAt: now,
                  activities: [
                    { id: makeId("ac"), type, title, detail, timestamp: now, actor: state.profile.name },
                    ...l.activities,
                  ],
                }
              : l
          ),
        }));
      },

      bulkAssignLeads: (leadIds, assigneeId) => {
        const idSet = new Set(leadIds);
        set((state) => ({
          leads: state.leads.map((l) => (idSet.has(l.id) ? { ...l, assigneeId } : l)),
        }));
      },

      bulkUpdateLeadStatus: (leadIds, status) => {
        const idSet = new Set(leadIds);
        const now = new Date().toISOString();
        set((state) => ({
          leads: state.leads.map((l) =>
            idSet.has(l.id)
              ? {
                  ...l,
                  status,
                  lastContactedAt: now,
                  activities: [
                    {
                      id: makeId("ac"),
                      type: "status",
                      title: `Bulk updated to ${status}`,
                      detail: "Updated via Leads table bulk action",
                      timestamp: now,
                      actor: state.profile.name,
                    },
                    ...l.activities,
                  ],
                }
              : l
          ),
        }));
      },

      addCampaign: (input) => {
        const now = new Date().toISOString();
        const sent = input.sendNow ? input.audienceCount : 0;
        const delivered = input.sendNow ? Math.round(sent * 0.97) : 0;
        const opened = input.sendNow
          ? Math.round(delivered * (input.channel === "whatsapp" ? 0.78 : input.channel === "push" ? 0.74 : 0.56))
          : 0;
        const replied = input.sendNow && input.channel !== "push" ? Math.round(opened * 0.24) : 0;
        const conversions = input.sendNow ? Math.max(1, Math.round(sent * 0.06)) : 0;

        const campaign: Campaign = {
          id: makeId("cmp"),
          name: input.name,
          channel: input.channel,
          status: input.sendNow ? "Active" : "Scheduled",
          audience: input.audience,
          audienceCount: input.audienceCount,
          templateTitle: input.templateTitle,
          message: input.message,
          ctaLabel: input.ctaLabel,
          sent,
          delivered,
          opened,
          replied,
          conversions,
          scheduledAt: input.sendNow ? undefined : input.scheduledAt,
          createdAt: now,
          createdBy: get().profile.name,
        };

        set((state) => ({
          campaigns: [campaign, ...state.campaigns],
          notifications: [
            {
              id: makeId("nt"),
              title: `${input.sendNow ? "Launched" : "Scheduled"}: ${campaign.name}`,
              description: `${campaign.channel.toUpperCase()} campaign targeting ${campaign.audienceCount} contacts.`,
              timestamp: now,
              read: false,
              category: "campaign",
            },
            ...state.notifications,
          ],
        }));
        return campaign;
      },

      updateCampaignStatus: (id, status) =>
        set((state) => ({
          campaigns: state.campaigns.map((c) => {
            if (c.id !== id) return c;
            if (status === "Active" && c.sent === 0) {
              const sent = c.audienceCount;
              const delivered = Math.round(sent * 0.97);
              const opened = Math.round(delivered * 0.72);
              const replied = c.channel === "push" ? 0 : Math.round(opened * 0.22);
              return { ...c, status, sent, delivered, opened, replied, conversions: Math.max(1, Math.round(sent * 0.05)) };
            }
            return { ...c, status };
          }),
        })),

      deleteCampaign: (id) =>
        set((state) => ({ campaigns: state.campaigns.filter((c) => c.id !== id) })),

      duplicateCampaign: (id) => {
        const orig = get().campaigns.find((c) => c.id === id);
        if (!orig) return;
        const copy: Campaign = {
          ...orig,
          id: makeId("cmp"),
          name: `${orig.name} (Copy)`,
          status: "Draft",
          sent: 0,
          delivered: 0,
          opened: 0,
          replied: 0,
          conversions: 0,
          createdAt: new Date().toISOString(),
          createdBy: get().profile.name,
        };
        set((state) => ({ campaigns: [copy, ...state.campaigns] }));
      },

      addFollowUp: (input) => {
        const lead = get().leads.find((l) => l.id === input.leadId);
        if (!lead) return null;
        const fu: FollowUp = {
          id: makeId("fu"),
          leadId: lead.id,
          leadName: lead.name,
          company: lead.company,
          phone: lead.phone,
          assigneeId: input.assigneeId,
          title: input.title,
          channel: input.channel,
          dueAt: input.dueAt,
          status: "upcoming",
          priority: input.priority,
          note: input.note,
        };
        const now = new Date().toISOString();
        set((state) => ({
          followUps: [fu, ...state.followUps],
          leads: state.leads.map((l) =>
            l.id === lead.id
              ? {
                  ...l,
                  activities: [
                    {
                      id: makeId("ac"),
                      type: "followup",
                      title: `Follow-up scheduled: ${input.title}`,
                      detail: `Via ${input.channel} on ${new Date(input.dueAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`,
                      timestamp: now,
                      actor: state.profile.name,
                    },
                    ...l.activities,
                  ],
                }
              : l
          ),
        }));
        return fu;
      },

      completeFollowUp: (id, outcome = "Completed smoothly") => {
        const now = new Date().toISOString();
        const fu = get().followUps.find((f) => f.id === id);
        set((state) => ({
          followUps: state.followUps.map((f) =>
            f.id === id ? { ...f, status: "completed", completedAt: now, outcome } : f
          ),
          team: fu
            ? state.team.map((m) =>
                m.id === fu.assigneeId ? { ...m, followUpsDone: m.followUpsDone + 1 } : m
              )
            : state.team,
          leads: fu
            ? state.leads.map((l) =>
                l.id === fu.leadId
                  ? {
                      ...l,
                      lastContactedAt: now,
                      activities: [
                        {
                          id: makeId("ac"),
                          type: "followup",
                          title: `Follow-up completed`,
                          detail: `${fu.title} — ${outcome}`,
                          timestamp: now,
                          actor: state.profile.name,
                        },
                        ...l.activities,
                      ],
                    }
                  : l
              )
            : state.leads,
        }));
      },

      rescheduleFollowUp: (id, dueAt) =>
        set((state) => ({
          followUps: state.followUps.map((f) =>
            f.id === id ? { ...f, dueAt, status: "upcoming" } : f
          ),
        })),

      deleteFollowUp: (id) =>
        set((state) => ({ followUps: state.followUps.filter((f) => f.id !== id) })),

      toggleAutomation: (id) =>
        set((state) => ({
          automations: state.automations.map((a) =>
            a.id === id ? { ...a, enabled: !a.enabled } : a
          ),
        })),

      addAutomation: (rule) =>
        set((state) => ({
          automations: [
            {
              id: makeId("aut"),
              ...rule,
              runs: 0,
              conversionLift: "New",
            },
            ...state.automations,
          ],
        })),

      logCall: (input) => {
        const now = new Date().toISOString();
        const call: CallLog = {
          id: makeId("call"),
          ...input,
          timestamp: now,
        };
        set((state) => ({
          callLogs: [call, ...state.callLogs],
          team: state.team.map((m) =>
            m.id === input.agentId ? { ...m, callsMade: m.callsMade + 1 } : m
          ),
          leads: input.leadId
            ? state.leads.map((l) =>
                l.id === input.leadId
                  ? {
                      ...l,
                      lastContactedAt: now,
                      activities: [
                        {
                          id: makeId("ac"),
                          type: "call",
                          title: `${input.direction[0].toUpperCase() + input.direction.slice(1)} Call (${Math.floor(input.durationSec / 60)}m ${input.durationSec % 60}s)`,
                          detail: input.note || "Logged from Call Assist",
                          timestamp: now,
                          actor: state.profile.name,
                        },
                        ...l.activities,
                      ],
                    }
                  : l
              )
            : state.leads,
        }));
      },

      addTeamMember: (member) => {
        const initials = member.name
          .split(" ")
          .map((w) => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();
        const color = AVATAR_PALETTE[get().team.length % AVATAR_PALETTE.length];
        set((state) => ({
          team: [
            ...state.team,
            {
              id: makeId("tm"),
              ...member,
              initials,
              presence: "online",
              avatarColor: color,
              callsMade: 0,
              followUpsDone: 0,
              dealsWon: 0,
              revenueWon: 0,
              conversionRate: 0,
              avgResponseMin: 0,
            },
          ],
        }));
      },

      updateMemberPresence: (id, presence) =>
        set((state) => ({
          team: state.team.map((m) => (m.id === id ? { ...m, presence } : m)),
        })),

      updateMemberTarget: (id, monthlyTarget) =>
        set((state) => ({
          team: state.team.map((m) => (m.id === id ? { ...m, monthlyTarget } : m)),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      pushNotification: (category, title, description) =>
        set((state) => ({
          notifications: [
            { id: makeId("nt"), category, title, description, timestamp: new Date().toISOString(), read: false },
            ...state.notifications,
          ],
        })),

      updateProfile: (patch) =>
        set((state) => ({ profile: { ...state.profile, ...patch } })),

      toggleIntegration: (id) =>
        set((state) => ({
          integrations: state.integrations.map((i) =>
            i.id === id ? { ...i, connected: !i.connected, lastSyncedAt: new Date().toISOString() } : i
          ),
        })),

      updateIntegration: (id, endpoint, apiKeyHint) =>
        set((state) => ({
          integrations: state.integrations.map((i) =>
            i.id === id ? { ...i, endpoint, apiKeyHint, lastSyncedAt: new Date().toISOString() } : i
          ),
        })),

      importSnapshot: (json) => {
        try {
          const parsed = JSON.parse(json);
          if (!parsed || !Array.isArray(parsed.leads) || !Array.isArray(parsed.campaigns)) {
            return false;
          }
          set({
            profile: parsed.profile ?? DEFAULT_PROFILE,
            leads: parsed.leads,
            campaigns: parsed.campaigns,
            followUps: Array.isArray(parsed.followUps) ? parsed.followUps : INITIAL_FOLLOWUPS,
            automations: Array.isArray(parsed.automations) ? parsed.automations : INITIAL_AUTOMATIONS,
            callLogs: Array.isArray(parsed.callLogs) ? parsed.callLogs : INITIAL_CALL_LOGS,
            team: Array.isArray(parsed.team) ? parsed.team : INITIAL_TEAM,
            integrations: Array.isArray(parsed.integrations) ? parsed.integrations : INITIAL_INTEGRATIONS,
          });
          return true;
        } catch {
          return false;
        }
      },

      resetDemoData: () => set({ ...initialData() }),
    }),
    {
      name: "cronberry-crm-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        profile: state.profile,
        leads: state.leads,
        campaigns: state.campaigns,
        followUps: state.followUps,
        automations: state.automations,
        callLogs: state.callLogs,
        team: state.team,
        notifications: state.notifications,
        integrations: state.integrations,
      }),
    }
  )
);
