export type Language = 'en' | 'ur';
export type ThemeMode = 'light' | 'dark';

export type ProfileType =
  | 'individual'
  | 'professional'
  | 'skilled_worker'
  | 'freelancer'
  | 'business'
  | 'organization'
  | 'institution';

export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected' | 'expired';
export type VerificationType = 'identity' | 'qualification' | 'license' | 'business' | 'organization';
export type PublicationStatus = 'draft' | 'published' | 'suspended';
export type DeliveryMode = 'onsite' | 'remote' | 'both';
export type AvailabilityStatus = 'available' | 'busy' | 'by_appointment' | 'unavailable';

export interface QualificationItem {
  id: string;
  title: string;
  institution: string;
  year: string;
  credentialUrl?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  description: string;
}

export interface SocialLinkItem {
  id: string;
  label: string;
  url: string;
}

export interface BranchItem {
  id: string;
  name: string;
  address: string;
  city: string;
  phone?: string;
  hours?: string;
}

export interface CustomFieldEntry {
  id: string;
  label: string;
  type:
    | 'short_text'
    | 'long_text'
    | 'number'
    | 'date'
    | 'url'
    | 'email'
    | 'phone'
    | 'boolean'
    | 'single_select'
    | 'multi_select'
    | 'location';
  value: string;
  visible: boolean;
}

export interface UserAccount {
  uid: string;
  email: string;
  displayName?: string;
  phone?: string;
  preferredLanguage: Language;
  accountStatus: 'active' | 'suspended' | 'deletion_requested';
  roles?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProfileRecord {
  profileId: string;
  ownerUid: string;
  profileType: ProfileType;
  profileTypes?: ProfileType[];
  fullName?: string;
  displayName: string;
  headline?: string;
  biography?: string;
  avatarUrl?: string;
  languages?: string[];
  professionIds?: string[];
  professionNames?: string[];
  industryIds?: string[];
  industryNames?: string[];
  specializations?: string[];
  skills?: string[];
  jobTitle?: string;
  yearsExperience?: number;
  qualifications?: QualificationItem[];
  experience?: ExperienceItem[];
  memberships?: string[];
  countryCode?: string;
  countryName?: string;
  region?: string;
  provinceOrState?: string;
  district?: string;
  city?: string;
  locality?: string;
  businessAddress?: string;
  serviceAreas?: string[];
  deliveryMode?: DeliveryMode;
  availability?: AvailabilityStatus;
  latitude?: number;
  longitude?: number;
  geohash?: string;
  publicEmail?: string;
  publicPhone?: string;
  publicWhatsapp?: string;
  website?: string;
  socialLinks?: SocialLinkItem[];
  businessType?: string;
  openingHours?: string;
  branches?: BranchItem[];
  teamMembers?: string[];
  customFields?: CustomFieldEntry[];
  sectionOrder?: string[];
  hiddenSections?: string[];
  searchKeywords?: string[];
  visibility: 'public' | 'private';
  publicationStatus: PublicationStatus;
  verificationStatus: VerificationStatus;
  verifiedBadges?: VerificationType[];
  viewCount?: number;
  reviewCount?: number;
  averageRating?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProfessionDoc {
  professionId: string;
  name: string;
  normalizedName: string;
  description?: string;
  industryName?: string;
  categoryName?: string;
  specializations?: string[];
  moderationStatus: 'approved' | 'pending' | 'merged';
  mergedIntoId?: string;
  createdBy: string;
  createdAt?: unknown;
}

export interface TaxonomyDoc {
  id: string;
  name: string;
  normalizedName: string;
  description?: string;
  parentId?: string;
  industryId?: string;
  status: 'active' | 'pending' | 'merged';
  createdBy: string;
  createdAt?: unknown;
}

export interface LocationNodeDoc {
  locationId: string;
  countryCode: string;
  countryName: string;
  region?: string;
  provinceOrState?: string;
  district?: string;
  city: string;
  locality?: string;
  status: 'active' | 'pending';
  createdBy: string;
  createdAt?: unknown;
}

export interface PortfolioItemDoc {
  itemId: string;
  profileId: string;
  ownerUid: string;
  itemType: 'project' | 'image' | 'document' | 'certificate' | 'publication' | 'video' | 'achievement';
  title: string;
  description?: string;
  mediaUrl?: string;
  visibility: 'public' | 'private';
  createdAt?: unknown;
}

export interface ServiceItemDoc {
  serviceId: string;
  profileId: string;
  ownerUid: string;
  name: string;
  description?: string;
  price?: string;
  currency: string;
  pricingModel?: 'fixed' | 'hourly' | 'project' | 'consultation' | 'quote';
  deliveryMode?: DeliveryMode;
  availability?: string;
  status: 'active' | 'paused';
  createdAt?: unknown;
}

export interface VerificationRequestDoc {
  requestId: string;
  profileId: string;
  ownerUid: string;
  profileDisplayName?: string;
  verificationType: VerificationType;
  authorityName?: string;
  referenceNumber?: string;
  documentUrl?: string;
  notes?: string;
  expiresAt?: string;
  status: 'pending' | 'under_review' | 'verified' | 'rejected' | 'expired';
  rejectionReason?: string;
  reviewerUid?: string;
  reviewedAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReviewDoc {
  reviewId: string;
  reviewerUid: string;
  reviewerName?: string;
  targetProfileId: string;
  targetOwnerUid: string;
  rating: number;
  comment: string;
  moderationStatus: 'published' | 'flagged' | 'removed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FavoriteDoc {
  favoriteId: string;
  ownerUid: string;
  targetProfileId: string;
  targetDisplayName: string;
  targetProfileType?: string;
  targetProfession?: string;
  createdAt?: unknown;
}

export interface InquiryDoc {
  inquiryId: string;
  senderUid: string;
  senderName?: string;
  senderEmail?: string;
  receiverProfileId: string;
  receiverOwnerUid: string;
  receiverDisplayName?: string;
  subject: string;
  message: string;
  reply?: string;
  status: 'open' | 'replied' | 'closed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReportDoc {
  reportId: string;
  reporterUid: string;
  targetType: 'profile' | 'review' | 'profession';
  targetId: string;
  reason: string;
  details?: string;
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
  resolutionNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NotificationDoc {
  notificationId: string;
  recipientUid: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt?: unknown;
}

export interface SearchHistoryDoc {
  historyId: string;
  ownerUid: string;
  queryText: string;
  locationText?: string;
  scope?: string;
  createdAt?: unknown;
}

export interface AuditLogDoc {
  logId: string;
  actorUid: string;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt?: unknown;
}

export type RouteView =
  | 'landing'
  | 'search'
  | 'explorer'
  | 'builder'
  | 'profile'
  | 'dashboard'
  | 'admin'
  | 'auth'
  | 'info';

export interface RouteState {
  view: RouteView;
  profileId?: string;
  searchQuery?: string;
  searchLocation?: string;
  searchScope?: string;
  entityFilter?: string;
  builderProfileId?: string;
  builderPresetType?: ProfileType;
  dashboardTab?: string;
  infoTab?: 'about' | 'help' | 'contact' | 'legal';
  authTab?: 'signup' | 'login' | 'verify';
  explorerTab?: 'professions' | 'industries' | 'locations';
  templatePreviewType?: ProfileType;
}
