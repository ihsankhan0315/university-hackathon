import { useEffect, useState, type FormEvent } from 'react';
import {
  Bell,
  Bookmark,
  Download,
  Inbox,
  LayoutDashboard,
  Mail,
  Plus,
  Settings,
  ShieldCheck,
  Upload,
  User,
} from 'lucide-react';
import {
  fetchMyFavorites,
  fetchMyInquiries,
  fetchMyNotifications,
  fetchMyProfiles,
  fetchMyVerificationRequests,
  markNotificationRead,
  replyInquiry,
  submitVerificationRequest,
  updateUserAccountDoc,
  uploadUserAsset,
} from '../lib/dataService';
import { useApp } from '../context/AppContext';
import { VerificationBadge } from '../components/VerificationBadge';
import type {
  FavoriteDoc,
  InquiryDoc,
  NotificationDoc,
  ProfileRecord,
  VerificationRequestDoc,
  VerificationType,
} from '../types';

type DashTab = 'overview' | 'profiles' | 'inquiries' | 'saved' | 'verification' | 'notifications' | 'settings';

export function DashboardPage() {
  const { user, account, navigate, notify } = useApp();
  const [tab, setTab] = useState<DashTab>('overview');
  const [roleContext, setRoleContext] = useState('Personal');
  const [profiles, setProfiles] = useState<ProfileRecord[]>([]);
  const [favorites, setFavorites] = useState<FavoriteDoc[]>([]);
  const [inquiries, setInquiries] = useState<{ sent: InquiryDoc[]; received: InquiryDoc[] }>({
    sent: [],
    received: [],
  });
  const [verifications, setVerifications] = useState<VerificationRequestDoc[]>([]);
  const [notifications, setNotifications] = useState<NotificationDoc[]>([]);
  const [loading, setLoading] = useState(true);

  // Verification submission state
  const [verProfileId, setVerProfileId] = useState('');
  const [verType, setVerType] = useState<VerificationType>('identity');
  const [verAuthority, setVerAuthority] = useState('');
  const [verRef, setVerRef] = useState('');
  const [verNotes, setVerNotes] = useState('');
  const [verDocUrl, setVerDocUrl] = useState('');
  const [verExpires, setVerExpires] = useState('');
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // Inquiry reply state
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});

  // Settings
  const [displayName, setDisplayName] = useState(account?.displayName || '');
  const [phone, setPhone] = useState(account?.phone || '');

  const reload = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [p, f, inq, ver, ntf] = await Promise.all([
        fetchMyProfiles(user.uid),
        fetchMyFavorites(user.uid),
        fetchMyInquiries(user.uid),
        fetchMyVerificationRequests(user.uid),
        fetchMyNotifications(user.uid),
      ]);
      setProfiles(p);
      setFavorites(f);
      setInquiries(inq);
      setVerifications(ver);
      setNotifications(ntf);
      if (p.length && !verProfileId) setVerProfileId(p[0].profileId);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, [user]);

  useEffect(() => {
    if (account) {
      setDisplayName(account.displayName || '');
      setPhone(account.phone || '');
    }
  }, [account]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center flex flex-col items-center gap-4">
        <h1 className="font-headline text-2xl font-bold">Sign In to Open Your Workspace</h1>
        <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">
          Manage your profiles, inquiries, saved items, and verification submissions securely.
        </p>
        <button
          type="button"
          onClick={() => navigate({ view: 'auth', authTab: 'login' })}
          className="px-5 py-2.5 rounded-md bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152] text-sm font-semibold"
        >
          Sign In
        </button>
      </div>
    );
  }

  const totalViews = profiles.reduce((acc, p) => acc + (p.viewCount || 0), 0);
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const handleUploadVerificationDoc = async (file: File) => {
    setUploadingDoc(true);
    try {
      const url = await uploadUserAsset('verifications', user.uid, file);
      setVerDocUrl(url);
      notify('Verification document uploaded privately.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleSubmitVerification = async (e: FormEvent) => {
    e.preventDefault();
    const target = profiles.find((p) => p.profileId === verProfileId);
    if (!target) {
      notify('Create a profile first before requesting verification.', 'info');
      return;
    }
    await submitVerificationRequest(user.uid, {
      profileId: target.profileId,
      profileDisplayName: target.displayName,
      verificationType: verType,
      authorityName: verAuthority,
      referenceNumber: verRef,
      documentUrl: verDocUrl,
      notes: verNotes,
      expiresAt: verExpires,
    });
    setVerAuthority('');
    setVerRef('');
    setVerNotes('');
    setVerDocUrl('');
    setVerExpires('');
    notify('Verification request submitted for admin review.', 'success');
    reload();
  };

  const handleExportData = () => {
    const bundle = {
      exportedAt: new Date().toISOString(),
      account: { uid: user.uid, email: user.email, displayName, phone },
      profiles,
      favorites,
      inquiries,
      verifications,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hunarmand-data-${user.uid.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Account data exported.', 'success');
  };

  const navItems: Array<{ id: DashTab; label: string; Icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
    { id: 'profiles', label: 'My Profiles', Icon: User },
    { id: 'inquiries', label: 'Inquiries', Icon: Mail },
    { id: 'saved', label: 'Saved Profiles', Icon: Bookmark },
    { id: 'verification', label: 'Verification Center', Icon: ShieldCheck },
    { id: 'notifications', label: 'Notifications', Icon: Bell },
    { id: 'settings', label: 'Settings & Privacy', Icon: Settings },
  ];

  return (
    <div className="max-w-7xl w-full mx-auto px-4 md:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Sidebar */}
      <aside className="lg:col-span-3 p-4 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#C4C6CF]/60 dark:border-[#314257]">
          <span className="font-title text-sm font-semibold">Workspace</span>
          <select
            aria-label="Dashboard role context"
            value={roleContext}
            onChange={(e) => setRoleContext(e.target.value)}
            className="px-2 py-1 rounded bg-[#EFF4FF] dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold"
          >
            <option>Personal</option>
            <option>Professional</option>
            <option>Business</option>
            <option>Organization</option>
          </select>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold text-start ${
                tab === id
                  ? 'bg-[#97F5CC] dark:bg-[#017756] text-[#003827] dark:text-[#9DFBD1]'
                  : 'text-[#44474E] dark:text-[#C4C6CF] hover:bg-[#EFF4FF] dark:hover:bg-[#1B2B3F]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => navigate({ view: 'builder' })}
          className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Create New Profile</span>
        </button>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 flex flex-col gap-6">
        {tab === 'overview' && (
          <>
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                ['Profile Views', totalViews, totalViews === 0 ? 'No visits recorded yet' : 'Across your profiles'],
                ['Inquiries', inquiries.received.length, inquiries.received.length === 0 ? 'Inbox is empty' : 'Received'],
                ['Saved Profiles', favorites.length, favorites.length === 0 ? 'No saved items yet' : 'Bookmarked'],
                ['Notifications', unreadNotifs, unreadNotifs === 0 ? 'All caught up' : 'Unread updates'],
              ].map(([label, value, sub]) => (
                <article
                  key={String(label)}
                  className="p-5 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-1"
                >
                  <span className="text-xs font-semibold text-[#44474E] dark:text-[#C4C6CF]">{label}</span>
                  <span className="font-headline text-3xl font-bold tabular-nums">{value}</span>
                  <span className="text-[11px] text-[#44474E] dark:text-[#C4C6CF]">{sub}</span>
                </article>
              ))}
            </section>

            <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-lg font-bold">Your Identities ({profiles.length})</h2>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'builder' })}
                  className="text-xs font-semibold text-[#006C4E] dark:text-[#7BD8B1] hover:underline"
                >
                  + Add Profile
                </button>
              </div>
              {loading ? (
                <p className="text-xs text-[#44474E]">Loading...</p>
              ) : profiles.length === 0 ? (
                <div className="p-8 rounded-lg bg-[#EFF4FF] dark:bg-[#1B2B3F] border border-dashed border-[#74777F] text-center flex flex-col items-center gap-2">
                  <Inbox className="w-7 h-7 text-[#44474E] dark:text-[#C4C6CF]" />
                  <p className="text-sm font-semibold">Your account starts completely empty</p>
                  <p className="text-xs text-[#44474E] dark:text-[#C4C6CF] max-w-md">
                    Create your first personal, professional, skilled worker, business, or organization profile when you are ready.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#C4C6CF]/50 dark:divide-[#314257]">
                  {profiles.map((p) => (
                    <div key={p.profileId} className="py-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-semibold text-sm">{p.displayName}</div>
                        <div className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                          {p.profileType} · {p.publicationStatus} · {p.visibility}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <VerificationBadge status={p.verificationStatus} compact />
                        <button
                          type="button"
                          onClick={() => navigate({ view: 'builder', builderProfileId: p.profileId })}
                          className="text-xs font-semibold text-[#006C4E] dark:text-[#7BD8B1] hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate({ view: 'profile', profileId: p.profileId })}
                          className="text-xs font-semibold hover:underline"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {tab === 'profiles' && (
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold">Manage Multiple Identities</h2>
              <button
                type="button"
                onClick={() => navigate({ view: 'builder' })}
                className="px-3 py-1.5 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-xs font-semibold"
              >
                + New Identity
              </button>
            </div>
            {profiles.length === 0 ? (
              <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">No profiles created yet.</p>
            ) : (
              profiles.map((p) => (
                <div key={p.profileId} className="p-4 rounded-lg border border-[#C4C6CF] dark:border-[#314257] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm">{p.displayName}</div>
                    <div className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                      {p.professionNames?.join(', ') || 'No profession assigned'} · {p.publicationStatus}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <VerificationBadge status={p.verificationStatus} compact />
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'builder', builderProfileId: p.profileId })}
                      className="px-3 py-1.5 rounded-md border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold"
                    >
                      Open Builder
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {tab === 'inquiries' && (
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-6">
            <div>
              <h2 className="font-headline text-lg font-bold mb-3">Received Inquiries ({inquiries.received.length})</h2>
              {inquiries.received.length === 0 ? (
                <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">No inquiries received yet.</p>
              ) : (
                inquiries.received.map((inq) => (
                  <div key={inq.inquiryId} className="p-4 mb-3 rounded-lg border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-2">
                    <div className="flex justify-between text-xs">
                      <strong>{inq.subject}</strong>
                      <span>Status: {inq.status}</span>
                    </div>
                    <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                      From: {inq.senderName} ({inq.senderEmail})
                    </p>
                    <p className="text-sm">{inq.message}</p>
                    {inq.reply && (
                      <div className="p-2.5 rounded bg-[#EFF4FF] dark:bg-[#1B2B3F] text-xs">
                        <strong>Your reply:</strong> {inq.reply}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={replyMap[inq.inquiryId] || ''}
                        onChange={(e) =>
                          setReplyMap((prev) => ({ ...prev, [inq.inquiryId]: e.target.value }))
                        }
                        placeholder="Write a reply..."
                        className="flex-1 px-3 py-1.5 rounded bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const text = replyMap[inq.inquiryId]?.trim();
                          if (!text) return;
                          await replyInquiry(inq.inquiryId, text);
                          setReplyMap((prev) => ({ ...prev, [inq.inquiryId]: '' }));
                          notify('Reply sent.', 'success');
                          reload();
                        }}
                        className="px-3 py-1.5 rounded bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-xs font-semibold"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-[#C4C6CF]/50 dark:border-[#314257] pt-4">
              <h2 className="font-headline text-lg font-bold mb-3">Sent Inquiries ({inquiries.sent.length})</h2>
              {inquiries.sent.length === 0 ? (
                <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">You have not contacted anyone yet.</p>
              ) : (
                inquiries.sent.map((inq) => (
                  <div key={inq.inquiryId} className="p-3 mb-2 rounded-lg bg-[#EFF4FF] dark:bg-[#1B2B3F] text-xs">
                    <strong>{inq.subject}</strong> → {inq.receiverDisplayName} · {inq.status}
                    {inq.reply && <div className="mt-1">Reply: {inq.reply}</div>}
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {tab === 'saved' && (
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-3">
            <h2 className="font-headline text-lg font-bold">Saved Profiles ({favorites.length})</h2>
            {favorites.length === 0 ? (
              <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">No saved profiles yet.</p>
            ) : (
              favorites.map((fav) => (
                <button
                  key={fav.favoriteId}
                  type="button"
                  onClick={() => navigate({ view: 'profile', profileId: fav.targetProfileId })}
                  className="text-start p-3 rounded-lg border border-[#C4C6CF] dark:border-[#314257] hover:border-[#006C4E]"
                >
                  <div className="font-semibold text-sm">{fav.targetDisplayName}</div>
                  <div className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                    {fav.targetProfileType} {fav.targetProfession ? `· ${fav.targetProfession}` : ''}
                  </div>
                </button>
              ))
            )}
          </section>
        )}

        {tab === 'verification' && (
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-5">
            <div>
              <h2 className="font-headline text-lg font-bold">Verification &amp; Trust Center</h2>
              <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                New accounts begin Unverified. Submit documents privately—only authorized administrators can approve verification.
              </p>
            </div>

            <form onSubmit={handleSubmitVerification} className="p-4 rounded-lg bg-[#EFF4FF] dark:bg-[#1B2B3F] flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={verProfileId}
                  onChange={(e) => setVerProfileId(e.target.value)}
                  className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                >
                  <option value="">Select profile to verify</option>
                  {profiles.map((p) => (
                    <option key={p.profileId} value={p.profileId}>
                      {p.displayName}
                    </option>
                  ))}
                </select>
                <select
                  value={verType}
                  onChange={(e) => setVerType(e.target.value as VerificationType)}
                  className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                >
                  <option value="identity">Identity Verification</option>
                  <option value="qualification">Qualification Verification</option>
                  <option value="license">Professional License</option>
                  <option value="business">Business Verification</option>
                  <option value="organization">Organization Verification</option>
                </select>
                <input
                  type="text"
                  value={verAuthority}
                  onChange={(e) => setVerAuthority(e.target.value)}
                  placeholder="Issuing authority / country board"
                  className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                />
                <input
                  type="text"
                  value={verRef}
                  onChange={(e) => setVerRef(e.target.value)}
                  placeholder="Document / License reference number"
                  className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="date"
                  value={verExpires}
                  onChange={(e) => setVerExpires(e.target.value)}
                  className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                />
                <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingDoc ? 'Uploading...' : verDocUrl ? 'Document Attached' : 'Upload Supporting Document'}</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadVerificationDoc(file);
                    }}
                  />
                </label>
              </div>
              <textarea
                rows={2}
                value={verNotes}
                onChange={(e) => setVerNotes(e.target.value)}
                placeholder="Notes for verification reviewer"
                className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
              />
              <button
                type="submit"
                disabled={!profiles.length}
                className="self-start px-4 py-2 rounded-md bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152] text-xs font-semibold disabled:opacity-40"
              >
                Submit Verification Request
              </button>
            </form>

            <div className="divide-y divide-[#C4C6CF]/50 dark:divide-[#314257]">
              {verifications.length === 0 ? (
                <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">No verification requests submitted yet.</p>
              ) : (
                verifications.map((req) => (
                  <div key={req.requestId} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <strong>{req.profileDisplayName}</strong> — {req.verificationType}
                      {req.authorityName ? ` · ${req.authorityName}` : ''}
                      {req.rejectionReason && (
                        <div className="text-[#BA1A1A] mt-0.5">Reason: {req.rejectionReason}</div>
                      )}
                    </div>
                    <VerificationBadge
                      status={req.status === 'under_review' ? 'pending' : req.status}
                      compact
                    />
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {tab === 'notifications' && (
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-3">
            <h2 className="font-headline text-lg font-bold">Notifications ({notifications.length})</h2>
            {notifications.length === 0 ? (
              <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">All caught up—no notifications yet.</p>
            ) : (
              notifications.map((ntf) => (
                <div
                  key={ntf.notificationId}
                  className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-3 ${
                    ntf.read
                      ? 'border-[#C4C6CF]/60 dark:border-[#314257] opacity-75'
                      : 'border-[#006C4E] bg-[#EFF4FF] dark:bg-[#1B2B3F]'
                  }`}
                >
                  <div>
                    <strong>{ntf.title}</strong>
                    <p className="text-[#44474E] dark:text-[#C4C6CF]">{ntf.message}</p>
                  </div>
                  {!ntf.read && (
                    <button
                      type="button"
                      onClick={async () => {
                        await markNotificationRead(ntf.notificationId);
                        setNotifications((prev) =>
                          prev.map((x) =>
                            x.notificationId === ntf.notificationId ? { ...x, read: true } : x
                          )
                        );
                      }}
                      className="text-[#006C4E] font-semibold shrink-0"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              ))
            )}
          </section>
        )}

        {tab === 'settings' && (
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-5">
            <h2 className="font-headline text-lg font-bold">Account Settings &amp; Privacy</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold">Account Display Name</span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold">Private Phone Number</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={async () => {
                  await updateUserAccountDoc(user.uid, { displayName, phone });
                  notify('Account preferences updated.', 'success');
                }}
                className="px-4 py-2 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-xs font-semibold"
              >
                Save Account Settings
              </button>
              <button
                type="button"
                onClick={handleExportData}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export My Data (JSON)</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await updateUserAccountDoc(user.uid, { accountStatus: 'deletion_requested' });
                  notify('Account deletion request recorded for admin review.', 'info');
                }}
                className="px-4 py-2 rounded-md border border-[#BA1A1A]/50 text-[#BA1A1A] dark:text-[#FFB4AB] text-xs font-semibold"
              >
                Request Account Deletion
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
