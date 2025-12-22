// Notification types and utilities
export type NotificationType =
  | "application-submitted"
  | "application-status-change"
  | "interview-scheduled"
  | "job-recommendation"
  | "message-received"
  | "job-shortlisted"
  | "new-application"
  | "job-approved"
  | "job-flagged"
  | "user-reported"

export interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  message: string
  relatedId?: string
  relatedType?: "job" | "application" | "user"
  isRead: boolean
  createdAt: Date
  icon?: string
  actionUrl?: string
}

export const notificationTemplates: Record<
  NotificationType,
  {
    title: (data: any) => string
    message: (data: any) => string
    icon: string
  }
> = {
  "application-submitted": {
    title: () => "Application Submitted",
    message: (data) => `Your application for ${data.jobTitle} has been submitted successfully.`,
    icon: "✅",
  },
  "application-status-change": {
    title: (data) => `Application ${data.status}`,
    message: (data) => `Your application for ${data.jobTitle} has been ${data.status}.`,
    icon: "📊",
  },
  "interview-scheduled": {
    title: () => "Interview Scheduled",
    message: (data) => `You have an interview scheduled for ${data.date} at ${data.time}.`,
    icon: "📞",
  },
  "job-recommendation": {
    title: () => "New Job Recommendation",
    message: (data) => `We found a job that matches your profile: ${data.jobTitle}`,
    icon: "💼",
  },
  "message-received": {
    title: (data) => `Message from ${data.senderName}`,
    message: (data) => data.messagePreview,
    icon: "💬",
  },
  "job-shortlisted": {
    title: () => "You've Been Shortlisted",
    message: (data) => `Great news! You\'ve been shortlisted for ${data.jobTitle}.`,
    icon: "⭐",
  },
  "new-application": {
    title: () => "New Application Received",
    message: (data) => `${data.candidateName} applied for ${data.jobTitle}.`,
    icon: "📨",
  },
  "job-approved": {
    title: () => "Job Listing Approved",
    message: (data) => `Your job listing for ${data.jobTitle} has been approved and is now live.`,
    icon: "✅",
  },
  "job-flagged": {
    title: () => "Job Flagged for Review",
    message: (data) => `Your job listing for ${data.jobTitle} has been flagged: ${data.reason}`,
    icon: "🚩",
  },
  "user-reported": {
    title: () => "Report Received",
    message: (data) => `A report has been filed and is being reviewed: ${data.reason}`,
    icon: "⚠️",
  },
}

export function createNotification(userId: string, type: NotificationType, data: any): Notification {
  const template = notificationTemplates[type]
  return {
    id: Math.random().toString(36).substring(7),
    userId,
    type,
    title: template.title(data),
    message: template.message(data),
    relatedId: data.relatedId,
    relatedType: data.relatedType,
    isRead: false,
    createdAt: new Date(),
    icon: template.icon,
    actionUrl: data.actionUrl,
  }
}
