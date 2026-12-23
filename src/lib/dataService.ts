import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  buildSearchKeywords,
  db,
  encodeGeohash,
  handleFirestoreError,
  makeSafeId,
  normalizeText,
  OperationType,
  storage,
} from './firebase';
import type {
  AuditLogDoc,
  FavoriteDoc,
  InquiryDoc,
  Language,
  LocationNodeDoc,
  NotificationDoc,
  PortfolioItemDoc,
  ProfessionDoc,
  ProfileRecord,
  ReportDoc,
  ReviewDoc,
  SearchHistoryDoc,
  ServiceItemDoc,
  TaxonomyDoc,
  UserAccount,
  VerificationRequestDoc,
  VerificationType,
} from '../types';

// ---------- User Account ----------
export async function ensureUserAccountDoc(
  uid: string,
  email: string,
  displayName?: string,
  preferredLanguage: Language = 'en'
): Promise<UserAccount | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      return snap.data() as UserAccount;
    }
    const payload = {
      uid,
      email: email.slice(0, 200),
      displayName: (displayName || '').slice(0, 120),
      phone: '',
      preferredLanguage,
      accountStatus: 'active' as const,
      roles: ['member'],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', uid), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserAccountDoc(
  uid: string,
  updates: Partial<Pick<UserAccount, 'displayName' | 'phone' | 'preferredLanguage' | 'accountStatus'>>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function checkAdminDoc(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

// ---------- Profiles ----------
export async function fetchMyProfiles(ownerUid: string): Promise<ProfileRecord[]> {
  try {
    const q = query(
      collection(db, 'profiles'),
      where('ownerUid', '==', ownerUid),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ProfileRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'profiles');
  }
}

export async function fetchPublishedProfiles(maxItems = 60): Promise<ProfileRecord[]> {
  try {
    const q = query(
      collection(db, 'profiles'),
      where('publicationStatus', '==', 'published'),
      where('visibility', '==', 'public'),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ProfileRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'profiles');
  }
}

export async function fetchProfileById(profileId: string): Promise<ProfileRecord | null> {
  try {
    const snap = await getDoc(doc(db, 'profiles', profileId));
    return snap.exists() ? (snap.data() as ProfileRecord) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `profiles/${profileId}`);
  }
}

export async function saveProfileRecord(
  ownerUid: string,
  draft: Partial<ProfileRecord> & { displayName: string; profileType: ProfileRecord['profileType'] },
  isNew: boolean
): Promise<ProfileRecord> {
  const profileId = isNew || !draft.profileId ? makeSafeId('prof') : draft.profileId;
  const geohash =
    typeof draft.latitude === 'number' &&
    typeof draft.longitude === 'number' &&
    !Number.isNaN(draft.latitude) &&
    !Number.isNaN(draft.longitude)
      ? encodeGeohash(draft.latitude, draft.longitude)
      : draft.geohash || '';

  const searchKeywords = buildSearchKeywords([
    draft.displayName,
    draft.fullName,
    draft.headline,
    draft.jobTitle,
    draft.businessType,
    draft.professionNames || [],
    draft.industryNames || [],
    draft.specializations || [],
    draft.skills || [],
    draft.countryName,
    draft.provinceOrState,
    draft.city,
    draft.locality,
    draft.serviceAreas || [],
  ]);

  const cleanBase = {
    profileId,
    ownerUid,
    profileType: draft.profileType,
    profileTypes: (draft.profileTypes?.length ? draft.profileTypes : [draft.profileType]).slice(0, 10),
    fullName: (draft.fullName || '').slice(0, 160),
    displayName: draft.displayName.trim().slice(0, 160),
    headline: (draft.headline || '').slice(0, 200),
    biography: (draft.biography || '').slice(0, 3000),
    avatarUrl: (draft.avatarUrl || '').slice(0, 600),
    languages: (draft.languages || []).slice(0, 15),
    professionIds: (draft.professionIds || []).slice(0, 20),
    professionNames: (draft.professionNames || []).slice(0, 20),
    industryIds: (draft.industryIds || []).slice(0, 15),
    industryNames: (draft.industryNames || []).slice(0, 15),
    specializations: (draft.specializations || []).slice(0, 25),
    skills: (draft.skills || []).slice(0, 40),
    jobTitle: (draft.jobTitle || '').slice(0, 160),
    yearsExperience: typeof draft.yearsExperience === 'number' ? draft.yearsExperience : 0,
    qualifications: (draft.qualifications || []).slice(0, 20),
    experience: (draft.experience || []).slice(0, 20),
    memberships: (draft.memberships || []).slice(0, 15),
    countryCode: (draft.countryCode || '').slice(0, 8),
    countryName: (draft.countryName || '').slice(0, 100),
    region: (draft.region || '').slice(0, 120),
    provinceOrState: (draft.provinceOrState || '').slice(0, 120),
    district: (draft.district || '').slice(0, 120),
    city: (draft.city || '').slice(0, 120),
    locality: (draft.locality || '').slice(0, 160),
    businessAddress: (draft.businessAddress || '').slice(0, 300),
    serviceAreas: (draft.serviceAreas || []).slice(0, 20),
    deliveryMode: draft.deliveryMode || 'both',
    availability: draft.availability || 'available',
    ...(typeof draft.latitude === 'number' && !Number.isNaN(draft.latitude)
      ? { latitude: draft.latitude }
      : {}),
    ...(typeof draft.longitude === 'number' && !Number.isNaN(draft.longitude)
      ? { longitude: draft.longitude }
      : {}),
    geohash: geohash.slice(0, 20),
    publicEmail: (draft.publicEmail || '').slice(0, 200),
    publicPhone: (draft.publicPhone || '').slice(0, 40),
    publicWhatsapp: (draft.publicWhatsapp || '').slice(0, 40),
    website: (draft.website || '').slice(0, 400),
    socialLinks: (draft.socialLinks || []).slice(0, 12),
    businessType: (draft.businessType || '').slice(0, 120),
    openingHours: (draft.openingHours || '').slice(0, 300),
    branches: (draft.branches || []).slice(0, 20),
    teamMembers: (draft.teamMembers || []).slice(0, 25),
    customFields: (draft.customFields || []).slice(0, 30),
    sectionOrder: (
      draft.sectionOrder || ['identity', 'profession', 'portfolio', 'services', 'location', 'contact', 'business']
    ).slice(0, 12),
    hiddenSections: (draft.hiddenSections || []).slice(0, 12),
    searchKeywords,
    visibility: draft.visibility || 'public',
    publicationStatus: draft.publicationStatus || 'draft',
  };

  try {
    if (isNew) {
      const newPayload = {
        ...cleanBase,
        verificationStatus: 'unverified' as const,
        verifiedBadges: [],
        viewCount: 0,
        reviewCount: 0,
        averageRating: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'profiles', profileId), newPayload);
      return newPayload as ProfileRecord;
    } else {
      const existingSnap = await getDoc(doc(db, 'profiles', profileId));
      const existing = existingSnap.data() as ProfileRecord;
      const updatePayload = {
        ...cleanBase,
        verificationStatus: existing.verificationStatus || 'unverified',
        verifiedBadges: existing.verifiedBadges || [],
        viewCount: existing.viewCount || 0,
        reviewCount: existing.reviewCount || 0,
        averageRating: existing.averageRating || 0,
        createdAt: existing.createdAt,
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'profiles', profileId), updatePayload);
      return updatePayload as ProfileRecord;
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `profiles/${profileId}`);
  }
}

export async function deleteProfileRecord(profileId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'profiles', profileId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `profiles/${profileId}`);
  }
}

export async function incrementProfileView(profileId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'profiles', profileId), {
      viewCount: increment(1),
    });
  } catch {
    // Non-critical analytics write; ignore permission denials for unauthenticated visitors
  }
}

// ---------- Dynamic Taxonomy Engine ----------
export async function fetchProfessions(maxItems = 200): Promise<ProfessionDoc[]> {
  try {
    const q = query(collection(db, 'professions'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ProfessionDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'professions');
  }
}

export async function createDynamicProfession(
  createdBy: string,
  input: { name: string; description?: string; industryName?: string; categoryName?: string; specializations?: string[] }
): Promise<ProfessionDoc> {
  const normalizedName = normalizeText(input.name);
  const existingQ = query(
    collection(db, 'professions'),
    where('normalizedName', '==', normalizedName),
    limit(1)
  );
  const existingSnap = await getDocs(existingQ);
  if (!existingSnap.empty) {
    return existingSnap.docs[0].data() as ProfessionDoc;
  }
  const professionId = makeSafeId('profession');
  const payload = {
    professionId,
    name: input.name.trim().slice(0, 120),
    normalizedName: normalizedName.slice(0, 120),
    description: (input.description || '').slice(0, 800),
    industryName: (input.industryName || '').slice(0, 120),
    categoryName: (input.categoryName || '').slice(0, 120),
    specializations: (input.specializations || []).slice(0, 25),
    moderationStatus: 'pending' as const,
    createdBy,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'professions', professionId), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `professions/${professionId}`);
  }
}

export async function fetchIndustries(maxItems = 100): Promise<TaxonomyDoc[]> {
  try {
    const q = query(collection(db, 'industries'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return { ...data, id: data.industryId } as TaxonomyDoc;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'industries');
  }
}

export async function createDynamicIndustry(createdBy: string, name: string, description = ''): Promise<TaxonomyDoc> {
  const normalizedName = normalizeText(name);
  const q = query(collection(db, 'industries'), where('normalizedName', '==', normalizedName), limit(1));
  const snap = await getDocs(q);
  if (!snap.empty) {
    const d = snap.docs[0].data();
    return { ...d, id: d.industryId } as TaxonomyDoc;
  }
  const industryId = makeSafeId('ind');
  const payload = {
    industryId,
    name: name.trim().slice(0, 120),
    normalizedName: normalizedName.slice(0, 120),
    description: description.slice(0, 600),
    status: 'pending' as const,
    createdBy,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'industries', industryId), payload);
    return { ...payload, id: industryId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `industries/${industryId}`);
  }
}

export async function createDynamicCategory(
  createdBy: string,
  name: string,
  industryId = '',
  parentId = ''
): Promise<TaxonomyDoc> {
  const normalizedName = normalizeText(name);
  const categoryId = makeSafeId('cat');
  const payload = {
    categoryId,
    name: name.trim().slice(0, 120),
    normalizedName: normalizedName.slice(0, 120),
    industryId: industryId.slice(0, 128),
    parentId: parentId.slice(0, 128),
    status: 'pending' as const,
    createdBy,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'professionCategories', categoryId), payload);
    return { ...payload, id: categoryId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `professionCategories/${categoryId}`);
  }
}

export async function fetchCategories(maxItems = 150): Promise<TaxonomyDoc[]> {
  try {
    const q = query(collection(db, 'professionCategories'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return { ...data, id: data.categoryId } as TaxonomyDoc;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'professionCategories');
  }
}

export async function fetchSkills(maxItems = 200): Promise<TaxonomyDoc[]> {
  try {
    const q = query(collection(db, 'skills'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return { ...data, id: data.skillId } as TaxonomyDoc;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'skills');
  }
}

export async function createDynamicSkill(createdBy: string, name: string): Promise<void> {
  const normalizedName = normalizeText(name);
  if (!normalizedName) return;
  const q = query(collection(db, 'skills'), where('normalizedName', '==', normalizedName), limit(1));
  const snap = await getDocs(q);
  if (!snap.empty) return;
  const skillId = makeSafeId('skill');
  try {
    await setDoc(doc(db, 'skills', skillId), {
      skillId,
      name: name.trim().slice(0, 80),
      normalizedName: normalizedName.slice(0, 80),
      status: 'pending',
      createdBy,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `skills/${skillId}`);
  }
}

// ---------- Locations ----------
export async function fetchLocations(maxItems = 150): Promise<LocationNodeDoc[]> {
  try {
    const q = query(collection(db, 'locations'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LocationNodeDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'locations');
  }
}

export async function createLocationNode(
  createdBy: string,
  input: Omit<LocationNodeDoc, 'locationId' | 'status' | 'createdBy' | 'createdAt'>
): Promise<LocationNodeDoc> {
  const locationId = makeSafeId('loc');
  const payload = {
    locationId,
    countryCode: input.countryCode.slice(0, 8),
    countryName: input.countryName.slice(0, 100),
    region: (input.region || '').slice(0, 120),
    provinceOrState: (input.provinceOrState || '').slice(0, 120),
    district: (input.district || '').slice(0, 120),
    city: input.city.slice(0, 120),
    locality: (input.locality || '').slice(0, 160),
    status: 'pending' as const,
    createdBy,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'locations', locationId), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `locations/${locationId}`);
  }
}

// ---------- Portfolio & Services ----------
export async function fetchPortfolioByProfile(profileId: string, includePrivate = false): Promise<PortfolioItemDoc[]> {
  try {
    const q = includePrivate
      ? query(collection(db, 'portfolioItems'), where('profileId', '==', profileId), limit(40))
      : query(
          collection(db, 'portfolioItems'),
          where('profileId', '==', profileId),
          where('visibility', '==', 'public'),
          limit(40)
        );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PortfolioItemDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'portfolioItems');
  }
}

export async function createPortfolioItem(
  ownerUid: string,
  profileId: string,
  input: Pick<PortfolioItemDoc, 'itemType' | 'title' | 'description' | 'mediaUrl' | 'visibility'>
): Promise<PortfolioItemDoc> {
  const itemId = makeSafeId('pf');
  const payload = {
    itemId,
    profileId,
    ownerUid,
    itemType: input.itemType,
    title: input.title.trim().slice(0, 160),
    description: (input.description || '').slice(0, 1200),
    mediaUrl: (input.mediaUrl || '').slice(0, 800),
    visibility: input.visibility,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'portfolioItems', itemId), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `portfolioItems/${itemId}`);
  }
}

export async function deletePortfolioItem(itemId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'portfolioItems', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `portfolioItems/${itemId}`);
  }
}

export async function fetchServicesByProfile(profileId: string): Promise<ServiceItemDoc[]> {
  try {
    const q = query(collection(db, 'services'), where('profileId', '==', profileId), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ServiceItemDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'services');
  }
}

export async function createServiceItem(
  ownerUid: string,
  profileId: string,
  input: Omit<ServiceItemDoc, 'serviceId' | 'profileId' | 'ownerUid' | 'createdAt'>
): Promise<ServiceItemDoc> {
  const serviceId = makeSafeId('srv');
  const payload = {
    serviceId,
    profileId,
    ownerUid,
    name: input.name.trim().slice(0, 160),
    description: (input.description || '').slice(0, 1200),
    price: (input.price || '').slice(0, 40),
    currency: (input.currency || 'USD').slice(0, 8),
    pricingModel: input.pricingModel || 'quote',
    deliveryMode: input.deliveryMode || 'both',
    availability: (input.availability || '').slice(0, 120),
    status: input.status || 'active',
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'services', serviceId), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `services/${serviceId}`);
  }
}

export async function deleteServiceItem(serviceId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${serviceId}`);
  }
}

// ---------- File Upload ----------
export async function uploadUserAsset(folder: string, uid: string, file: File): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const path = `${folder}/${uid}/${Date.now()}_${safeName}`;
  const fileRef = ref(storage, path);
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
}

// ---------- Verification Requests ----------
export async function fetchMyVerificationRequests(ownerUid: string): Promise<VerificationRequestDoc[]> {
  try {
    const q = query(
      collection(db, 'verificationRequests'),
      where('ownerUid', '==', ownerUid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as VerificationRequestDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'verificationRequests');
  }
}

export async function submitVerificationRequest(
  ownerUid: string,
  input: {
    profileId: string;
    profileDisplayName: string;
    verificationType: VerificationType;
    authorityName?: string;
    referenceNumber?: string;
    documentUrl?: string;
    notes?: string;
    expiresAt?: string;
  }
): Promise<VerificationRequestDoc> {
  const requestId = makeSafeId('ver');
  const payload = {
    requestId,
    profileId: input.profileId,
    ownerUid,
    profileDisplayName: input.profileDisplayName.slice(0, 160),
    verificationType: input.verificationType,
    authorityName: (input.authorityName || '').slice(0, 160),
    referenceNumber: (input.referenceNumber || '').slice(0, 120),
    documentUrl: (input.documentUrl || '').slice(0, 800),
    notes: (input.notes || '').slice(0, 1000),
    expiresAt: (input.expiresAt || '').slice(0, 40),
    status: 'pending' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'verificationRequests', requestId), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `verificationRequests/${requestId}`);
  }
}

// ---------- Reviews ----------
export async function fetchReviewsByProfile(profileId: string): Promise<ReviewDoc[]> {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('targetProfileId', '==', profileId),
      where('moderationStatus', '==', 'published'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ReviewDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function submitReview(
  reviewerUid: string,
  reviewerName: string,
  targetProfileId: string,
  targetOwnerUid: string,
  rating: number,
  comment: string
): Promise<ReviewDoc> {
  const reviewId = makeSafeId('rev');
  const payload = {
    reviewId,
    reviewerUid,
    reviewerName: reviewerName.slice(0, 120),
    targetProfileId,
    targetOwnerUid,
    rating: Math.max(1, Math.min(5, Math.round(rating))),
    comment: comment.trim().slice(0, 1500),
    moderationStatus: 'published' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'reviews', reviewId), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${reviewId}`);
  }
}

// ---------- Favorites ----------
export async function fetchMyFavorites(ownerUid: string): Promise<FavoriteDoc[]> {
  try {
    const q = query(collection(db, 'favorites'), where('ownerUid', '==', ownerUid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as FavoriteDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'favorites');
  }
}

export async function toggleFavorite(
  ownerUid: string,
  profile: ProfileRecord,
  existingFavId?: string
): Promise<string | null> {
  if (existingFavId) {
    try {
      await deleteDoc(doc(db, 'favorites', existingFavId));
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `favorites/${existingFavId}`);
    }
  }
  const favoriteId = makeSafeId('fav');
  try {
    await setDoc(doc(db, 'favorites', favoriteId), {
      favoriteId,
      ownerUid,
      targetProfileId: profile.profileId,
      targetDisplayName: profile.displayName.slice(0, 160),
      targetProfileType: profile.profileType,
      targetProfession: (profile.professionNames?.[0] || profile.jobTitle || '').slice(0, 160),
      createdAt: serverTimestamp(),
    });
    return favoriteId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `favorites/${favoriteId}`);
  }
}

// ---------- Inquiries ----------
export async function fetchMyInquiries(uid: string): Promise<{ sent: InquiryDoc[]; received: InquiryDoc[] }> {
  try {
    const [sentSnap, recSnap] = await Promise.all([
      getDocs(query(collection(db, 'inquiries'), where('senderUid', '==', uid), limit(40))),
      getDocs(query(collection(db, 'inquiries'), where('receiverOwnerUid', '==', uid), limit(40))),
    ]);
    return {
      sent: sentSnap.docs.map((d) => d.data() as InquiryDoc),
      received: recSnap.docs.map((d) => d.data() as InquiryDoc),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

export async function sendInquiry(input: {
  senderUid: string;
  senderName: string;
  senderEmail: string;
  receiverProfileId: string;
  receiverOwnerUid: string;
  receiverDisplayName: string;
  subject: string;
  message: string;
}): Promise<InquiryDoc> {
  const inquiryId = makeSafeId('inq');
  const payload = {
    inquiryId,
    senderUid: input.senderUid,
    senderName: input.senderName.slice(0, 120),
    senderEmail: input.senderEmail.slice(0, 200),
    receiverProfileId: input.receiverProfileId,
    receiverOwnerUid: input.receiverOwnerUid,
    receiverDisplayName: input.receiverDisplayName.slice(0, 160),
    subject: input.subject.trim().slice(0, 160),
    message: input.message.trim().slice(0, 2000),
    status: 'open' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'inquiries', inquiryId), payload);
    const notifId = makeSafeId('ntf');
    await setDoc(doc(db, 'notifications', notifId), {
      notificationId: notifId,
      recipientUid: input.receiverOwnerUid,
      type: 'inquiry',
      title: 'New Inquiry Received',
      message: `${input.senderName || 'A user'} sent an inquiry regarding ${input.subject}`.slice(0, 600),
      read: false,
      createdAt: serverTimestamp(),
    });
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `inquiries/${inquiryId}`);
  }
}

export async function replyInquiry(inquiryId: string, reply: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      reply: reply.trim().slice(0, 2000),
      status: 'replied',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${inquiryId}`);
  }
}

// ---------- Notifications & Search History ----------
export async function fetchMyNotifications(uid: string): Promise<NotificationDoc[]> {
  try {
    const q = query(collection(db, 'notifications'), where('recipientUid', '==', uid), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as NotificationDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'notifications');
  }
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notificationId}`);
  }
}

export async function fetchSearchHistory(uid: string): Promise<SearchHistoryDoc[]> {
  try {
    const q = query(collection(db, 'searchHistory'), where('ownerUid', '==', uid), limit(15));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SearchHistoryDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'searchHistory');
  }
}

export async function saveSearchHistory(
  uid: string,
  queryText: string,
  locationText = '',
  scope = 'all'
): Promise<void> {
  if (!queryText.trim()) return;
  const historyId = makeSafeId('sh');
  try {
    await setDoc(doc(db, 'searchHistory', historyId), {
      historyId,
      ownerUid: uid,
      queryText: queryText.trim().slice(0, 160),
      locationText: locationText.trim().slice(0, 160),
      scope: scope.slice(0, 40),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-critical history write
  }
}

export async function clearSearchHistoryItem(historyId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'searchHistory', historyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `searchHistory/${historyId}`);
  }
}

// ---------- Reports & Support ----------
export async function submitReport(
  reporterUid: string,
  targetType: 'profile' | 'review' | 'profession',
  targetId: string,
  reason: string,
  details = ''
): Promise<void> {
  const reportId = makeSafeId('rep');
  try {
    await setDoc(doc(db, 'reports', reportId), {
      reportId,
      reporterUid,
      targetType,
      targetId,
      reason: reason.trim().slice(0, 160),
      details: details.trim().slice(0, 1500),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reports/${reportId}`);
  }
}

export async function submitSupportMessage(
  senderUid: string,
  email: string,
  subject: string,
  message: string
): Promise<void> {
  const messageId = makeSafeId('sup');
  try {
    await setDoc(doc(db, 'supportMessages', messageId), {
      messageId,
      senderUid,
      email: email.trim().slice(0, 200),
      subject: subject.trim().slice(0, 160),
      message: message.trim().slice(0, 2000),
      status: 'open',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `supportMessages/${messageId}`);
  }
}

// ---------- Admin Console ----------
export async function logAudit(
  actorUid: string,
  action: string,
  targetType: string,
  targetId: string,
  summary: string
): Promise<void> {
  const logId = makeSafeId('log');
  try {
    await setDoc(doc(db, 'auditLogs', logId), {
      logId,
      actorUid,
      action: action.slice(0, 100),
      targetType: targetType.slice(0, 60),
      targetId: targetId.slice(0, 128),
      summary: summary.slice(0, 600),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `auditLogs/${logId}`);
  }
}

export async function fetchAdminOverviewData(): Promise<{
  users: UserAccount[];
  profiles: ProfileRecord[];
  professions: ProfessionDoc[];
  verifications: VerificationRequestDoc[];
  reports: ReportDoc[];
  locations: LocationNodeDoc[];
  auditLogs: AuditLogDoc[];
}> {
  const [usersSnap, profSnap, taxSnap, verSnap, repSnap, locSnap, auditSnap] = await Promise.all([
    getDocs(query(collection(db, 'users'), limit(100))),
    getDocs(query(collection(db, 'profiles'), limit(100))),
    getDocs(query(collection(db, 'professions'), limit(150))),
    getDocs(query(collection(db, 'verificationRequests'), limit(100))),
    getDocs(query(collection(db, 'reports'), limit(100))),
    getDocs(query(collection(db, 'locations'), limit(100))),
    getDocs(query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(60))),
  ]);
  return {
    users: usersSnap.docs.map((d) => d.data() as UserAccount),
    profiles: profSnap.docs.map((d) => d.data() as ProfileRecord),
    professions: taxSnap.docs.map((d) => d.data() as ProfessionDoc),
    verifications: verSnap.docs.map((d) => d.data() as VerificationRequestDoc),
    reports: repSnap.docs.map((d) => d.data() as ReportDoc),
    locations: locSnap.docs.map((d) => d.data() as LocationNodeDoc),
    auditLogs: auditSnap.docs.map((d) => d.data() as AuditLogDoc),
  };
}

export async function adminReviewVerification(
  adminUid: string,
  req: VerificationRequestDoc,
  decision: 'verified' | 'rejected',
  rejectionReason = ''
): Promise<void> {
  await updateDoc(doc(db, 'verificationRequests', req.requestId), {
    status: decision,
    rejectionReason: rejectionReason.slice(0, 600),
    reviewerUid: adminUid,
    reviewedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  const profSnap = await getDoc(doc(db, 'profiles', req.profileId));
  if (profSnap.exists()) {
    const prof = profSnap.data() as ProfileRecord;
    const badges = new Set<VerificationType>(prof.verifiedBadges || []);
    if (decision === 'verified') {
      badges.add(req.verificationType);
    } else {
      badges.delete(req.verificationType);
    }
    await updateDoc(doc(db, 'profiles', req.profileId), {
      verificationStatus: decision === 'verified' ? 'verified' : badges.size > 0 ? 'verified' : 'rejected',
      verifiedBadges: Array.from(badges),
      updatedAt: serverTimestamp(),
    });
  }
  const notifId = makeSafeId('ntf');
  await setDoc(doc(db, 'notifications', notifId), {
    notificationId: notifId,
    recipientUid: req.ownerUid,
    type: 'verification',
    title: decision === 'verified' ? 'Verification Approved' : 'Verification Rejected',
    message:
      decision === 'verified'
        ? `Your ${req.verificationType} verification for ${req.profileDisplayName || 'your profile'} has been approved.`
        : `Your ${req.verificationType} verification request was rejected. ${rejectionReason}`.slice(0, 600),
    read: false,
    createdAt: serverTimestamp(),
  });
  await logAudit(
    adminUid,
    `verification_${decision}`,
    'verificationRequest',
    req.requestId,
    `${decision} ${req.verificationType} for profile ${req.profileId}`
  );
}

export async function adminModerateProfession(
  adminUid: string,
  professionId: string,
  status: 'approved' | 'merged',
  mergedIntoId = ''
): Promise<void> {
  await updateDoc(doc(db, 'professions', professionId), {
    moderationStatus: status,
    mergedIntoId: mergedIntoId.slice(0, 128),
  });
  await logAudit(adminUid, `profession_${status}`, 'profession', professionId, `Updated status to ${status}`);
}

export async function adminSetProfileStatus(
  adminUid: string,
  profileId: string,
  publicationStatus: ProfileRecord['publicationStatus']
): Promise<void> {
  await updateDoc(doc(db, 'profiles', profileId), {
    publicationStatus,
    updatedAt: serverTimestamp(),
  });
  await logAudit(adminUid, `profile_${publicationStatus}`, 'profile', profileId, `Set status to ${publicationStatus}`);
}

export async function adminSetUserStatus(
  adminUid: string,
  uid: string,
  accountStatus: UserAccount['accountStatus']
): Promise<void> {
  await updateDoc(doc(db, 'users', uid), {
    accountStatus,
    updatedAt: serverTimestamp(),
  });
  await logAudit(adminUid, `user_${accountStatus}`, 'user', uid, `Set user status to ${accountStatus}`);
}

export async function adminResolveReport(
  adminUid: string,
  reportId: string,
  status: ReportDoc['status'],
  resolutionNote = ''
): Promise<void> {
  await updateDoc(doc(db, 'reports', reportId), {
    status,
    resolutionNote: resolutionNote.slice(0, 600),
    updatedAt: serverTimestamp(),
  });
  await logAudit(adminUid, `report_${status}`, 'report', reportId, resolutionNote || `Report ${status}`);
}

export async function adminApproveLocation(adminUid: string, locationId: string): Promise<void> {
  await updateDoc(doc(db, 'locations', locationId), { status: 'active' });
  await logAudit(adminUid, 'location_approved', 'location', locationId, 'Approved location entry');
}
