import { useEffect, useState, type FormEvent } from 'react';
import {
  Bookmark,
  Building2,
  Flag,
  Globe,
  Mail,
  MapPin,
  Phone,
  Star,
  Store,
  User,
} from 'lucide-react';
import {
  fetchMyFavorites,
  fetchPortfolioByProfile,
  fetchProfileById,
  fetchReviewsByProfile,
  fetchServicesByProfile,
  incrementProfileView,
  sendInquiry,
  submitReport,
  submitReview,
  toggleFavorite,
} from '../lib/dataService';
import { PROFILE_TYPE_LABELS, VERIFICATION_TYPE_LABELS } from '../lib/referenceData';
import { useApp } from '../context/AppContext';
import { VerificationBadge } from '../components/VerificationBadge';
import type { PortfolioItemDoc, ProfileRecord, ProfileType, ReviewDoc, ServiceItemDoc } from '../types';

export function PublicProfilePage() {
  const { user, route, language, navigate, notify } = useApp();
  const [templateType, setTemplateType] = useState<ProfileType>(
    route.templatePreviewType || 'professional'
  );
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioItemDoc[]>([]);
  const [services, setServices] = useState<ServiceItemDoc[]>([]);
  const [reviews, setReviews] = useState<ReviewDoc[]>([]);
  const [favId, setFavId] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(route.profileId));

  // Inquiry form
  const [showInquiry, setShowInquiry] = useState(false);
  const [inqSubject, setInqSubject] = useState('');
  const [inqMessage, setInqMessage] = useState('');

  // Review form
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');

  // Report form
  const [showReport, setShowReport] = useState(false);
  const [repReason, setRepReason] = useState('');
  const [repDetails, setRepDetails] = useState('');

  useEffect(() => {
    if (!route.profileId) {
      setProfile(null);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetchProfileById(route.profileId)
      .then(async (rec) => {
        if (!active) return;
        setProfile(rec);
        if (rec) {
          incrementProfileView(rec.profileId);
          const [pf, srv, rev] = await Promise.all([
            fetchPortfolioByProfile(rec.profileId, user?.uid === rec.ownerUid).catch(() => []),
            fetchServicesByProfile(rec.profileId).catch(() => []),
            fetchReviewsByProfile(rec.profileId).catch(() => []),
          ]);
          if (active) {
            setPortfolio(pf);
            setServices(srv);
            setReviews(rev);
          }
          if (user) {
            const favs = await fetchMyFavorites(user.uid).catch(() => []);
            const found = favs.find((f) => f.targetProfileId === rec.profileId);
            if (active) setFavId(found?.favoriteId || null);
          }
        }
      })
      .catch(() => {
        if (active) setProfile(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [route.profileId, user]);

  // Empty template preview mode
  if (!route.profileId) {
    const headingMap: Record<string, string> = {
      professional: '[Display Name / Professional Title]',
      business: '[Registered Business Name]',
      organization: '[Organization / Institution Name]',
    };
    const subMap: Record<string, string> = {
      professional: '[User-defined Profession, Industry & Primary Location]',
      business: '[Business Type, Service Areas & Operating Hours]',
      organization: '[Institution Category, Mission & Public Location]',
    };
    const Icon =
      templateType === 'business' ? Store : templateType === 'organization' ? Building2 : User;

    return (
      <div className="max-w-7xl w-full mx-auto px-4 md:px-8 py-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#EFF4FF] dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
          <div>
            <h1 className="font-headline text-lg font-bold">Public Profile Template (Empty State)</h1>
            <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
              Displays only fields supplied by the profile owner—zero prepopulated user data.
            </p>
          </div>
          <div className="inline-flex rounded-md border border-[#C4C6CF] dark:border-[#314257] overflow-hidden">
            {(['professional', 'business', 'organization'] as ProfileType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTemplateType(t)}
                className={`px-3.5 py-1.5 text-xs font-semibold capitalize ${
                  templateType === t
                    ? 'bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152]'
                    : 'bg-white dark:bg-[#102034] text-[#0B1C30] dark:text-[#D3E4FE]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <section className="p-6 md:p-8 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-5">
            <div className="w-20 h-20 rounded-full bg-[#EFF4FF] dark:bg-[#1B2B3F] border border-dashed border-[#74777F] flex items-center justify-center shrink-0">
              <Icon className="w-8 h-8 text-[#44474E] dark:text-[#C4C6CF]" />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-headline text-2xl font-bold">{headingMap[templateType] || headingMap.professional}</h2>
                <VerificationBadge status="unverified" />
              </div>
              <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">{subMap[templateType] || subMap.professional}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(user ? { view: 'builder', builderPresetType: templateType } : { view: 'auth', authTab: 'signup', builderPresetType: templateType })}
            className="px-4 py-2 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold"
          >
            Build This Identity
          </button>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 flex flex-col gap-5">
            {[
              ['About & Biography', 'No biography or introduction has been published for this profile yet.'],
              ['Portfolio, Projects & Certificates', 'No portfolio items, documents, or certifications have been uploaded yet.'],
              ['Services & Offerings', 'No services, pricing, or availability details have been added yet.'],
              ['Reviews (0)', 'No reviews yet.'],
            ].map(([title, body]) => (
              <section key={title} className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
                <h3 className="font-title text-base font-semibold mb-1.5">{title}</h3>
                <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">{body}</p>
              </section>
            ))}
          </div>
          <aside className="lg:col-span-4 flex flex-col gap-5">
            {[
              ['Skills & Specializations', 'No skills listed yet.'],
              ['Location & Service Area', 'No country, city, or service area configured yet.'],
              ['Contact Channels', 'Only owner-approved contact methods appear here.'],
            ].map(([title, body]) => (
              <section key={title} className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
                <h3 className="font-title text-base font-semibold mb-1.5">{title}</h3>
                <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">{body}</p>
              </section>
            ))}
          </aside>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl w-full mx-auto px-4 md:px-8 py-12">
        <div className="h-44 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] animate-pulse" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center flex flex-col items-center gap-3">
        <h1 className="font-headline text-2xl font-bold">Profile Unavailable</h1>
        <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">
          This profile may be unpublished, private, or removed by its owner.
        </p>
        <button
          type="button"
          onClick={() => navigate({ view: 'search' })}
          className="px-4 py-2 rounded-md bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152] text-sm font-semibold"
        >
          Back to Discovery
        </button>
      </div>
    );
  }

  const isOwner = user?.uid === profile.ownerUid;
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  const handleToggleFavorite = async () => {
    if (!user) {
      navigate({ view: 'auth', authTab: 'login' });
      return;
    }
    const next = await toggleFavorite(user.uid, profile, favId || undefined);
    setFavId(next);
    notify(next ? 'Profile saved to your favorites.' : 'Removed from saved profiles.', 'info');
  };

  const handleSendInquiry = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate({ view: 'auth', authTab: 'login' });
      return;
    }
    await sendInquiry({
      senderUid: user.uid,
      senderName: user.displayName || user.email || 'Member',
      senderEmail: user.email || '',
      receiverProfileId: profile.profileId,
      receiverOwnerUid: profile.ownerUid,
      receiverDisplayName: profile.displayName,
      subject: inqSubject,
      message: inqMessage,
    });
    setInqSubject('');
    setInqMessage('');
    setShowInquiry(false);
    notify('Inquiry sent directly to the profile owner.', 'success');
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate({ view: 'auth', authTab: 'login' });
      return;
    }
    if (isOwner) {
      notify('Self-reviews are not permitted.', 'error');
      return;
    }
    try {
      const created = await submitReview(
        user.uid,
        user.displayName || user.email || 'Verified Member',
        profile.profileId,
        profile.ownerUid,
        revRating,
        revComment
      );
      setReviews((prev) => [created, ...prev]);
      setRevComment('');
      notify('Thank you! Your authentic review has been published.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to submit review.', 'error');
    }
  };

  const handleReport = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate({ view: 'auth', authTab: 'login' });
      return;
    }
    await submitReport(user.uid, 'profile', profile.profileId, repReason, repDetails);
    setShowReport(false);
    setRepReason('');
    setRepDetails('');
    notify('Report submitted for moderation review.', 'info');
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 md:px-8 py-8 flex flex-col gap-6">
      {/* Header Card */}
      <section className="p-6 md:p-8 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-5">
          <div className="w-20 h-20 rounded-full bg-[#EFF4FF] dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257] flex items-center justify-center shrink-0 overflow-hidden">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.displayName} className="w-full h-full object-cover" />
            ) : (
              <User className="w-8 h-8 text-[#00142F] dark:text-[#B0C8F1]" />
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-headline text-2xl sm:text-3xl font-bold">{profile.displayName}</h1>
              <VerificationBadge status={profile.verificationStatus} />
            </div>
            <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">
              {PROFILE_TYPE_LABELS[profile.profileType]?.[language] || profile.profileType}
              {profile.professionNames?.length ? ` · ${profile.professionNames.join(', ')}` : ''}
              {profile.jobTitle ? ` · ${profile.jobTitle}` : ''}
            </p>
            {profile.headline && <p className="text-sm text-[#0B1C30] dark:text-[#D3E4FE]">{profile.headline}</p>}
            {(profile.verifiedBadges || []).length > 0 && (
              <div className="text-xs text-[#006C4E] dark:text-[#7BD8B1] font-medium">
                Verified credentials:{' '}
                {(profile.verifiedBadges || [])
                  .map((b) => VERIFICATION_TYPE_LABELS[b]?.[language] || b)
                  .join(' · ')}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isOwner ? (
            <button
              type="button"
              onClick={() => navigate({ view: 'builder', builderProfileId: profile.profileId })}
              className="px-4 py-2 rounded-md bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152] text-sm font-semibold"
            >
              Edit Profile
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowInquiry((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Send Inquiry</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleToggleFavorite}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md border text-sm font-semibold ${
              favId
                ? 'border-[#006C4E] text-[#006C4E] bg-[#97F5CC]/40'
                : 'border-[#C4C6CF] dark:border-[#314257]'
            }`}
          >
            <Bookmark className="w-4 h-4" aria-hidden="true" />
            <span>{favId ? 'Saved' : 'Save'}</span>
          </button>
          {!isOwner && (
            <button
              type="button"
              onClick={() => setShowReport((v) => !v)}
              aria-label="Report profile"
              className="p-2 rounded-md border border-[#C4C6CF] dark:border-[#314257] text-[#44474E] hover:text-[#BA1A1A]"
            >
              <Flag className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </section>

      {showInquiry && (
        <form onSubmit={handleSendInquiry} className="p-6 rounded-xl bg-[#EFF4FF] dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-3">
          <h2 className="font-title text-base font-semibold">Send Direct Inquiry to {profile.displayName}</h2>
          <input
            type="text"
            required
            value={inqSubject}
            onChange={(e) => setInqSubject(e.target.value)}
            placeholder="Subject"
            className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
          />
          <textarea
            rows={3}
            required
            value={inqMessage}
            onChange={(e) => setInqMessage(e.target.value)}
            placeholder="Write your message or service request..."
            className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
          />
          <button
            type="submit"
            className="self-start px-5 py-2 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold"
          >
            Send Message
          </button>
        </form>
      )}

      {showReport && (
        <form onSubmit={handleReport} className="p-6 rounded-xl bg-[#FFDAD6]/40 dark:bg-[#93000A]/30 border border-[#BA1A1A]/30 flex flex-col gap-3">
          <h2 className="font-title text-base font-semibold">Report Profile</h2>
          <input
            type="text"
            required
            value={repReason}
            onChange={(e) => setRepReason(e.target.value)}
            placeholder="Reason (e.g., Impersonation, Spam, Prohibited content)"
            className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
          />
          <textarea
            rows={2}
            value={repDetails}
            onChange={(e) => setRepDetails(e.target.value)}
            placeholder="Additional details (optional)"
            className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
          />
          <button type="submit" className="self-start px-4 py-2 rounded-md bg-[#BA1A1A] text-white text-xs font-semibold">
            Submit Report
          </button>
        </form>
      )}

      {/* Body Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 flex flex-col gap-5">
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
            <h2 className="font-title text-base font-semibold mb-2">About &amp; Biography</h2>
            <p className="text-sm leading-relaxed text-[#44474E] dark:text-[#C4C6CF] whitespace-pre-wrap">
              {profile.biography || 'No biography or introduction has been published for this profile yet.'}
            </p>
          </section>

          {((profile.qualifications || []).length > 0 || (profile.experience || []).length > 0) && (
            <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4">
              <h2 className="font-title text-base font-semibold">Qualifications &amp; Experience</h2>
              {(profile.qualifications || []).length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-[#44474E] dark:text-[#C4C6CF]">Education &amp; Credentials</span>
                  {(profile.qualifications || []).map((q) => (
                    <div key={q.id} className="text-sm">
                      <strong>{q.title}</strong> — {q.institution} {q.year ? `(${q.year})` : ''}
                    </div>
                  ))}
                </div>
              )}
              {(profile.experience || []).length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-[#44474E] dark:text-[#C4C6CF]">Work History</span>
                  {(profile.experience || []).map((ex) => (
                    <div key={ex.id} className="text-sm">
                      <strong>{ex.role}</strong> — {ex.organization} {ex.period ? `(${ex.period})` : ''}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
            <h2 className="font-title text-base font-semibold mb-3">
              Portfolio, Projects &amp; Certificates ({portfolio.length})
            </h2>
            {portfolio.length === 0 ? (
              <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">
                No portfolio items, documents, or certifications have been uploaded yet.
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-[#C4C6CF]/50 dark:divide-[#314257]">
                {portfolio.map((item) => (
                  <div key={item.itemId} className="py-3 flex flex-col gap-1">
                    <div className="text-sm font-semibold">{item.title}</div>
                    <div className="text-xs text-[#44474E] dark:text-[#C4C6CF]">{item.itemType}</div>
                    {item.description && <p className="text-xs">{item.description}</p>}
                    {item.mediaUrl && (
                      <a
                        href={item.mediaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#006C4E] dark:text-[#7BD8B1] underline"
                      >
                        View attachment
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
            <h2 className="font-title text-base font-semibold mb-3">
              Services &amp; Offerings ({services.length})
            </h2>
            {services.length === 0 ? (
              <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">
                No services, pricing, or availability details have been added yet.
              </p>
            ) : (
              <div className="divide-y divide-[#C4C6CF]/50 dark:divide-[#314257]">
                {services.map((srv) => (
                  <div key={srv.serviceId} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold">{srv.name}</div>
                      {srv.description && (
                        <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">{srv.description}</p>
                      )}
                    </div>
                    <span className="text-xs font-mono tabular-nums font-semibold shrink-0">
                      {srv.price ? `${srv.currency} ${srv.price}` : srv.pricingModel || 'Quote'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {(profile.branches || []).length > 0 && (
            <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
              <h2 className="font-title text-base font-semibold mb-3">Branches &amp; Locations</h2>
              <div className="flex flex-col gap-2 text-sm">
                {(profile.branches || []).map((br) => (
                  <div key={br.id}>
                    <strong>{br.name}</strong> — {[br.address, br.city].filter(Boolean).join(', ')}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Authentic Reviews */}
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-base font-semibold tabular-nums">
                Reviews ({reviews.length})
              </h2>
              {reviews.length > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums">
                  <Star className="w-3.5 h-3.5 text-[#9B4500]" />
                  <span>{averageRating.toFixed(1)} / 5</span>
                </span>
              )}
            </div>
            {reviews.length === 0 ? (
              <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">No reviews yet.</p>
            ) : (
              <div className="divide-y divide-[#C4C6CF]/50 dark:divide-[#314257]">
                {reviews.map((rev) => (
                  <div key={rev.reviewId} className="py-3 flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">{rev.reviewerName || 'Authenticated Customer'}</span>
                      <span className="font-mono tabular-nums">{rev.rating} / 5</span>
                    </div>
                    <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}

            {user && !isOwner && (
              <form onSubmit={handleSubmitReview} className="pt-3 border-t border-[#C4C6CF]/50 dark:border-[#314257] flex flex-col gap-3">
                <span className="text-xs font-semibold">Write an Authentic Review</span>
                <div className="flex items-center gap-2 text-xs">
                  <label htmlFor="rev-rating">Rating:</label>
                  <select
                    id="rev-rating"
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="px-2 py-1 rounded bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257]"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  required
                  minLength={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Share your genuine experience..."
                  className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                />
                <button
                  type="submit"
                  className="self-start px-4 py-2 rounded-md bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152] text-xs font-semibold"
                >
                  Submit Review
                </button>
              </form>
            )}
          </section>
        </div>

        {/* Right Info Sidebar */}
        <aside className="lg:col-span-4 flex flex-col gap-5">
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
            <h2 className="font-title text-base font-semibold mb-2">Skills &amp; Specializations</h2>
            <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
              {[...(profile.skills || []), ...(profile.specializations || [])].join(' · ') ||
                'No skills listed yet.'}
            </p>
          </section>

          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-2">
            <h2 className="font-title text-base font-semibold">Location &amp; Service Area</h2>
            <p className="inline-flex items-start gap-2 text-xs text-[#44474E] dark:text-[#C4C6CF]">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {[profile.businessAddress, profile.locality, profile.city, profile.district, profile.provinceOrState, profile.countryName]
                  .filter(Boolean)
                  .join(', ') || 'No country, city, or service area configured yet.'}
              </span>
            </p>
            {(profile.serviceAreas || []).length > 0 && (
              <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                Service areas: {(profile.serviceAreas || []).join(' · ')}
              </p>
            )}
            {profile.openingHours && (
              <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">Hours: {profile.openingHours}</p>
            )}
          </section>

          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-2">
            <h2 className="font-title text-base font-semibold">Contact Channels</h2>
            {!profile.publicEmail && !profile.publicPhone && !profile.publicWhatsapp && !profile.website ? (
              <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                Only owner-approved contact methods appear here.
              </p>
            ) : (
              <div className="flex flex-col gap-2 text-xs">
                {profile.publicEmail && (
                  <a href={`mailto:${profile.publicEmail}`} className="inline-flex items-center gap-2 hover:text-[#006C4E]">
                    <Mail className="w-3.5 h-3.5" /> {profile.publicEmail}
                  </a>
                )}
                {profile.publicPhone && (
                  <a href={`tel:${profile.publicPhone}`} className="inline-flex items-center gap-2 hover:text-[#006C4E]">
                    <Phone className="w-3.5 h-3.5" /> {profile.publicPhone}
                  </a>
                )}
                {profile.publicWhatsapp && (
                  <span className="inline-flex items-center gap-2">WhatsApp: {profile.publicWhatsapp}</span>
                )}
                {profile.website && (
                  <a href={profile.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-[#006C4E] underline">
                    <Globe className="w-3.5 h-3.5" /> {profile.website}
                  </a>
                )}
              </div>
            )}
          </section>

          {(profile.customFields || []).filter((f) => f.visible).length > 0 && (
            <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-2">
              <h2 className="font-title text-base font-semibold">Additional Details</h2>
              {(profile.customFields || [])
                .filter((f) => f.visible)
                .map((f) => (
                  <div key={f.id} className="text-xs">
                    <strong>{f.label}:</strong> {f.value}
                  </div>
                ))}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
