import { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Flag,
  Globe,
  Layers,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  adminApproveLocation,
  adminModerateProfession,
  adminResolveReport,
  adminReviewVerification,
  adminSetProfileStatus,
  adminSetUserStatus,
  fetchAdminOverviewData,
} from '../lib/dataService';
import { useApp } from '../context/AppContext';
import type {
  AuditLogDoc,
  LocationNodeDoc,
  ProfessionDoc,
  ProfileRecord,
  ReportDoc,
  UserAccount,
  VerificationRequestDoc,
} from '../types';

type AdminTab = 'overview' | 'users' | 'taxonomy' | 'locations' | 'verification' | 'moderation' | 'security';

export function AdminPage() {
  const { user, isAdmin, navigate, notify } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [profiles, setProfiles] = useState<ProfileRecord[]>([]);
  const [professions, setProfessions] = useState<ProfessionDoc[]>([]);
  const [verifications, setVerifications] = useState<VerificationRequestDoc[]>([]);
  const [reports, setReports] = useState<ReportDoc[]>([]);
  const [locations, setLocations] = useState<LocationNodeDoc[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogDoc[]>([]);
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});

  const reload = async () => {
    if (!user || !isAdmin) return;
    setLoading(true);
    try {
      const data = await fetchAdminOverviewData();
      setUsers(data.users);
      setProfiles(data.profiles);
      setProfessions(data.professions);
      setVerifications(data.verifications);
      setReports(data.reports);
      setLocations(data.locations);
      setAuditLogs(data.auditLogs);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to load admin console.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, [user, isAdmin]);

  if (!user || !isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center flex flex-col items-center gap-4">
        <ShieldAlert className="w-10 h-10 text-[#BA1A1A]" />
        <h1 className="font-headline text-2xl font-bold">Restricted Administration Console</h1>
        <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">
          Access to Hunarmand moderation, verification approval, and security logs is strictly restricted to authorized administrators.
        </p>
        <button
          type="button"
          onClick={() => navigate({ view: 'landing' })}
          className="px-4 py-2 rounded-md bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152] text-sm font-semibold"
        >
          Return Home
        </button>
      </div>
    );
  }

  const publishedCount = profiles.filter((p) => p.publicationStatus === 'published').length;
  const pendingProfCount = professions.filter((p) => p.moderationStatus === 'pending').length;
  const pendingVerCount = verifications.filter((v) => v.status === 'pending' || v.status === 'under_review').length;
  const openReportCount = reports.filter((r) => r.status === 'open' || r.status === 'reviewing').length;

  const navItems: Array<{ id: AdminTab; label: string; Icon: typeof Activity }> = [
    { id: 'overview', label: 'Overview', Icon: Activity },
    { id: 'users', label: 'Users & Profiles', Icon: Users },
    { id: 'taxonomy', label: 'Professions & Categories', Icon: Layers },
    { id: 'locations', label: 'Locations', Icon: Globe },
    { id: 'verification', label: 'Verification Queue', Icon: ShieldCheck },
    { id: 'moderation', label: 'Reports & Moderation', Icon: Flag },
    { id: 'security', label: 'Security Logs', Icon: Shield },
  ];

  return (
    <div className="max-w-7xl w-full mx-auto px-4 md:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <aside className="lg:col-span-3 rounded-xl bg-[#00142F] dark:bg-[#000F21] text-white p-4 flex flex-col gap-5">
        <div className="flex items-center gap-2.5 px-2">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-[#006C4E] text-white">
            <ShieldCheck className="w-4 h-4" />
          </span>
          <span className="font-title text-sm font-semibold">Hunarmand Admin</span>
        </div>
        <nav className="flex flex-col gap-1">
          {navItems.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold text-start ${
                tab === id ? 'bg-[#0F294A] text-white' : 'text-white/75 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="px-2 pt-3 border-t border-white/15 text-[11px] text-white/60">
          Platform Administration
        </div>
      </aside>

      <div className="lg:col-span-9 flex flex-col gap-6">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ['Published Profiles', publishedCount],
            ['Suggested Professions', pendingProfCount],
            ['Pending Verifications', pendingVerCount],
            ['Open Reports', openReportCount],
          ].map(([label, val]) => (
            <article
              key={String(label)}
              className="p-5 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]"
            >
              <span className="text-xs font-semibold text-[#44474E] dark:text-[#C4C6CF]">{label}</span>
              <div className="font-headline text-3xl font-bold tabular-nums mt-1">{val}</div>
            </article>
          ))}
        </section>

        {loading && (
          <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">Syncing moderation queues...</p>
        )}

        {tab === 'overview' && (
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
            <div className="flex items-center justify-between border-b border-[#C4C6CF] dark:border-[#314257] pb-3 mb-4">
              <h2 className="font-title text-base font-semibold">Verification &amp; Taxonomy Queue</h2>
              <span className="text-xs tabular-nums text-[#44474E] dark:text-[#C4C6CF]">
                {pendingVerCount + pendingProfCount + openReportCount} items
              </span>
            </div>
            {pendingVerCount + pendingProfCount + openReportCount === 0 ? (
              <div className="py-10 text-center flex flex-col items-center gap-2 text-[#44474E] dark:text-[#C4C6CF]">
                <CheckCircle2 className="w-8 h-8" />
                <p className="text-sm max-w-md">
                  No pending verification requests, user-suggested professions, or moderation reports in the queue.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2 text-xs">
                {pendingVerCount > 0 && (
                  <button type="button" onClick={() => setTab('verification')} className="text-start p-3 rounded bg-[#EFF4FF] dark:bg-[#1B2B3F] font-semibold">
                    {pendingVerCount} verification request(s) awaiting review →
                  </button>
                )}
                {pendingProfCount > 0 && (
                  <button type="button" onClick={() => setTab('taxonomy')} className="text-start p-3 rounded bg-[#EFF4FF] dark:bg-[#1B2B3F] font-semibold">
                    {pendingProfCount} custom profession(s) awaiting review →
                  </button>
                )}
                {openReportCount > 0 && (
                  <button type="button" onClick={() => setTab('moderation')} className="text-start p-3 rounded bg-[#FFDAD6]/60 dark:bg-[#93000A]/40 font-semibold">
                    {openReportCount} moderation report(s) open →
                  </button>
                )}
              </div>
            )}
          </section>
        )}

        {tab === 'users' && (
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-6">
            <div>
              <h2 className="font-title text-base font-semibold mb-3">Registered Accounts ({users.length})</h2>
              <div className="divide-y divide-[#C4C6CF]/50 dark:divide-[#314257] text-xs">
                {users.map((u) => (
                  <div key={u.uid} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong>{u.displayName || u.email}</strong> · {u.email} · Status: {u.accountStatus}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await adminSetUserStatus(user.uid, u.uid, u.accountStatus === 'suspended' ? 'active' : 'suspended');
                          notify('Account status updated.', 'success');
                          reload();
                        }}
                        className="px-2.5 py-1 rounded border border-[#C4C6CF] dark:border-[#314257] font-semibold"
                      >
                        {u.accountStatus === 'suspended' ? 'Restore' : 'Suspend'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-[#C4C6CF]/50 dark:border-[#314257] pt-4">
              <h2 className="font-title text-base font-semibold mb-3">Profiles ({profiles.length})</h2>
              <div className="divide-y divide-[#C4C6CF]/50 dark:divide-[#314257] text-xs">
                {profiles.map((p) => (
                  <div key={p.profileId} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong>{p.displayName}</strong> · {p.profileType} · {p.publicationStatus}
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminSetProfileStatus(
                          user.uid,
                          p.profileId,
                          p.publicationStatus === 'suspended' ? 'published' : 'suspended'
                        );
                        notify('Profile status updated.', 'success');
                        reload();
                      }}
                      className="px-2.5 py-1 rounded border border-[#C4C6CF] dark:border-[#314257] font-semibold"
                    >
                      {p.publicationStatus === 'suspended' ? 'Restore' : 'Suspend'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {tab === 'taxonomy' && (
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
            <h2 className="font-title text-base font-semibold mb-3">Professions Moderation ({professions.length})</h2>
            {professions.length === 0 ? (
              <p className="text-xs text-[#44474E]">No professions submitted yet.</p>
            ) : (
              <div className="divide-y divide-[#C4C6CF]/50 dark:divide-[#314257] text-xs">
                {professions.map((p) => (
                  <div key={p.professionId} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong>{p.name}</strong> · {p.industryName || 'General'} · Status: {p.moderationStatus}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await adminModerateProfession(user.uid, p.professionId, 'approved');
                          notify('Profession approved.', 'success');
                          reload();
                        }}
                        className="px-2.5 py-1 rounded bg-[#006C4E] text-white font-semibold"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminModerateProfession(user.uid, p.professionId, 'merged');
                          notify('Marked as merged.', 'info');
                          reload();
                        }}
                        className="px-2.5 py-1 rounded border border-[#C4C6CF] dark:border-[#314257] font-semibold"
                      >
                        Mark Merged
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'locations' && (
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
            <h2 className="font-title text-base font-semibold mb-3">Location Submissions ({locations.length})</h2>
            {locations.length === 0 ? (
              <p className="text-xs text-[#44474E]">No locations submitted yet.</p>
            ) : (
              <div className="divide-y divide-[#C4C6CF]/50 dark:divide-[#314257] text-xs">
                {locations.map((loc) => (
                  <div key={loc.locationId} className="py-2.5 flex items-center justify-between gap-2">
                    <span>
                      {[loc.locality, loc.city, loc.provinceOrState, loc.countryName].filter(Boolean).join(', ')} ({loc.status})
                    </span>
                    {loc.status !== 'active' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await adminApproveLocation(user.uid, loc.locationId);
                          notify('Location approved.', 'success');
                          reload();
                        }}
                        className="px-2.5 py-1 rounded bg-[#006C4E] text-white font-semibold"
                      >
                        Approve
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'verification' && (
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
            <h2 className="font-title text-base font-semibold mb-3">Verification Queue ({verifications.length})</h2>
            {verifications.length === 0 ? (
              <p className="text-xs text-[#44474E]">No verification requests in queue.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {verifications.map((req) => (
                  <div key={req.requestId} className="p-4 rounded-lg border border-[#C4C6CF] dark:border-[#314257] text-xs flex flex-col gap-2">
                    <div className="flex justify-between">
                      <strong>
                        {req.profileDisplayName} — {req.verificationType}
                      </strong>
                      <span>Status: {req.status}</span>
                    </div>
                    {req.authorityName && <div>Authority: {req.authorityName}</div>}
                    {req.referenceNumber && <div>Ref #: {req.referenceNumber}</div>}
                    {req.documentUrl && (
                      <a href={req.documentUrl} target="_blank" rel="noopener noreferrer" className="text-[#006C4E] underline">
                        Review Document
                      </a>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <input
                        type="text"
                        value={rejectReasons[req.requestId] || ''}
                        onChange={(e) =>
                          setRejectReasons((prev) => ({ ...prev, [req.requestId]: e.target.value }))
                        }
                        placeholder="Rejection reason (if rejecting)"
                        className="flex-1 min-w-[180px] px-2.5 py-1 rounded bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257]"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await adminReviewVerification(user.uid, req, 'verified');
                          notify('Verification approved.', 'success');
                          reload();
                        }}
                        className="px-3 py-1 rounded bg-[#006C4E] text-white font-semibold"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminReviewVerification(user.uid, req, 'rejected', rejectReasons[req.requestId] || '');
                          notify('Verification rejected.', 'info');
                          reload();
                        }}
                        className="px-3 py-1 rounded bg-[#BA1A1A] text-white font-semibold"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'moderation' && (
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
            <h2 className="font-title text-base font-semibold mb-3">Reports &amp; Moderation ({reports.length})</h2>
            {reports.length === 0 ? (
              <p className="text-xs text-[#44474E]">No open reports.</p>
            ) : (
              <div className="divide-y divide-[#C4C6CF]/50 dark:divide-[#314257] text-xs">
                {reports.map((rep) => (
                  <div key={rep.reportId} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong>{rep.reason}</strong> ({rep.targetType}: {rep.targetId}) · {rep.status}
                      {rep.details && <div className="text-[#44474E]">{rep.details}</div>}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await adminResolveReport(user.uid, rep.reportId, 'resolved', 'Reviewed and resolved');
                          reload();
                        }}
                        className="px-2.5 py-1 rounded bg-[#006C4E] text-white font-semibold"
                      >
                        Resolve
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminResolveReport(user.uid, rep.reportId, 'dismissed', 'No violation found');
                          reload();
                        }}
                        className="px-2.5 py-1 rounded border border-[#C4C6CF] font-semibold"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'security' && (
          <section className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
            <h2 className="font-title text-base font-semibold mb-3">Security &amp; Audit Logs ({auditLogs.length})</h2>
            {auditLogs.length === 0 ? (
              <p className="text-xs text-[#44474E]">No sensitive admin actions logged yet.</p>
            ) : (
              <div className="divide-y divide-[#C4C6CF]/50 dark:divide-[#314257] text-xs font-mono">
                {auditLogs.map((log) => (
                  <div key={log.logId} className="py-2">
                    {log.action} · {log.targetType}/{log.targetId} — {log.summary}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
