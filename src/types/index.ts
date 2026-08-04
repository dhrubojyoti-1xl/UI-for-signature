export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  jobTitle?: string;
  department?: string;
  company: string | Company;
  signatureId?: string;
  status: 'active' | 'inactive' | 'invited' | 'suspended';
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export type UserRole = 'super_admin' | 'company_admin' | 'manager' | 'user';

export interface Company {
  _id: string;
  name: string;
  slug: string;
  domain?: string;
  logo?: string;
  favicon?: string;
  website?: string;
  phone?: string;
  email?: string;
  address?: CompanyAddress;
  branding: CompanyBranding;
  plan: string | Plan;
  subscription?: Subscription;
  settings: CompanySettings;
  userCount: number;
  status: 'active' | 'suspended' | 'trial' | 'cancelled';
  trialEndsAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyAddress {
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}

export interface CompanyBranding {
  primaryColor: string;
  secondaryColor?: string;
  accentColor?: string;
  fontFamily?: string;
  logoUrl?: string;
  iconUrl?: string;
}

export interface CompanySettings {
  defaultSignatureTemplate?: string;
  autoAssignSignature: boolean;
  allowUserEditing: boolean;
  enforceSignature: boolean;
  timezone?: string;
}

export interface Signature {
  _id: string;
  name: string;
  userId?: string;
  companyId: string;
  templateId?: string;
  html: string;
  thumbnailUrl?: string;
  fields: SignatureFields;
  styling: SignatureStyling;
  status: 'draft' | 'active' | 'archived';
  isDeployed: boolean;
  deployedAt?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface SignatureFields {
  firstName?: string;
  lastName?: string;
  fullName?: string;
  jobTitle?: string;
  department?: string;
  company?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  website?: string;
  address?: string;
  profilePhoto?: string;
  companyLogo?: string;
  bannerImage?: string;
  disclaimer?: string;
  socialLinks?: SocialLink[];
  customFields?: CustomField[];
}

export interface SocialLink {
  platform: string;
  url: string;
  icon?: string;
}

export interface CustomField {
  label: string;
  value: string;
  type: 'text' | 'link' | 'phone';
}

export interface SignatureStyling {
  layout: 'horizontal' | 'vertical' | 'compact';
  fontFamily: string;
  fontSize: number;
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
  linkColor: string;
  separatorStyle: 'solid' | 'dashed' | 'dotted' | 'none';
  separatorColor: string;
  imageShape: 'square' | 'rounded' | 'circle';
  imageSize: number;
  spacing: 'compact' | 'normal' | 'relaxed';
  showIcons: boolean;
  iconStyle: 'filled' | 'outlined' | 'branded';
}

export interface Template {
  _id: string;
  name: string;
  description?: string;
  category: string;
  html: string;
  thumbnailUrl?: string;
  previewUrl?: string;
  fields: string[];
  styling: Partial<SignatureStyling>;
  isDefault: boolean;
  isPublic: boolean;
  companyId?: string;
  usageCount: number;
  tags?: string[];
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface Schedule {
  _id: string;
  name: string;
  companyId: string;
  signatureId?: string;
  templateId?: string;
  targetType: 'all' | 'department' | 'team' | 'users';
  targetIds: string[];
  startDate: string;
  endDate?: string;
  timezone: string;
  status: 'scheduled' | 'active' | 'paused' | 'completed' | 'cancelled';
  deployedCount: number;
  totalCount: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Asset {
  _id: string;
  filename: string;
  originalName: string;
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  companyId: string;
  uploadedBy: string;
  usedIn: string[];
  createdAt: string;
}

export interface Plan {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  currency: string;
  interval: 'monthly' | 'yearly';
  features: PlanFeature[];
  limits: PlanLimits;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface PlanFeature {
  key: string;
  label: string;
  included: boolean;
}

export interface PlanLimits {
  maxUsers: number;
  maxSignatures: number;
  maxTemplates: number;
  maxAssetStorage: number;
  maxSchedules: number;
}

export interface Subscription {
  _id: string;
  companyId: string;
  planId: string;
  status: 'active' | 'past_due' | 'cancelled' | 'trialing';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  paymentMethod?: string;
  stripeSubscriptionId?: string;
  razorpaySubscriptionId?: string;
}

export interface Invoice {
  _id: string;
  companyId: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
  paidAt?: string;
  invoiceUrl?: string;
  createdAt: string;
}

export interface Notification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  category: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface Ticket {
  _id: string;
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  userId: string;
  companyId: string;
  assignedTo?: string;
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface TicketMessage {
  _id: string;
  content: string;
  sender: string;
  senderRole: 'user' | 'admin' | 'system';
  attachments?: string[];
  createdAt: string;
}

export interface AuditLog {
  _id: string;
  action: string;
  resource: string;
  resourceId: string;
  userId: string;
  companyId: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalUsers: number;
  activeUsers: number;
  totalSignatures: number;
  deployedSignatures: number;
  adoptionRate: number;
  templates: number;
  activeSchedules: number;
  recentActivity: ActivityItem[];
  trends: TrendData[];
}

export interface ActivityItem {
  _id: string;
  type: string;
  description: string;
  userId?: string;
  userName?: string;
  timestamp: string;
}

export interface TrendData {
  date: string;
  value: number;
  label?: string;
}

export interface Coupon {
  _id: string;
  code: string;
  description?: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  maxUses: number;
  usedCount: number;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string>;
  statusCode?: number;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken?: string;
  company?: Company;
}

export interface DashboardStats {
  summary: AnalyticsSummary;
  signaturesByStatus: { status: string; count: number }[];
  usersByRole: { role: string; count: number }[];
  deploymentsOverTime: TrendData[];
  topTemplates: { template: Template; count: number }[];
}
