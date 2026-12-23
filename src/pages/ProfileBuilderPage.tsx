import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  LocateFixed,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  createDynamicSkill,
  createPortfolioItem,
  createServiceItem,
  deletePortfolioItem,
  deleteProfileRecord,
  deleteServiceItem,
  fetchMyProfiles,
  fetchPortfolioByProfile,
  fetchProfileById,
  fetchServicesByProfile,
  saveProfileRecord,
  uploadUserAsset,
} from '../lib/dataService';
import { CURRENCY_CODES, PROFILE_TYPE_LABELS, WORLD_COUNTRIES } from '../lib/referenceData';
import { useApp } from '../context/AppContext';
import { DynamicProfessionSelector } from '../components/DynamicProfessionSelector';
import type {
  AvailabilityStatus,
  BranchItem,
  CustomFieldEntry,
  DeliveryMode,
  ExperienceItem,
  PortfolioItemDoc,
  ProfileRecord,
  ProfileType,
  QualificationItem,
  ServiceItemDoc,
} from '../types';

const ALL_SECTION_IDS = [
  { id: 'identity', label: '1. Personal Identity' },
  { id: 'profession', label: '2. Dynamic Profession & Skills' },
  { id: 'portfolio', label: '3. Portfolio & Certificates' },
  { id: 'services', label: '4. Services & Pricing' },
  { id: 'location', label: '5. Location & Service Area' },
  { id: 'contact', label: '6. Contact Visibility' },
  { id: 'business', label: '7. Business & Branches' },
  { id: 'custom', label: '8. Custom Fields' },
];

const ALL_PROFILE_TYPES: ProfileType[] = [
  'individual',
  'professional',
  'skilled_worker',
  'freelancer',
  'business',
  'organization',
  'institution',
];

function emptyDraft(presetType: ProfileType = 'professional'): Partial<ProfileRecord> {
  return {
    profileType: presetType,
    profileTypes: [presetType],
    fullName: '',
    displayName: '',
    headline: '',
    biography: '',
    languages: [],
    professionIds: [],
    professionNames: [],
    industryNames: [],
    specializations: [],
    skills: [],
    jobTitle: '',
    yearsExperience: 0,
    qualifications: [],
    experience: [],
    countryCode: '',
    countryName: '',
    region: '',
    provinceOrState: '',
    district: '',
    city: '',
    locality: '',
    businessAddress: '',
    serviceAreas: [],
    deliveryMode: 'both',
    availability: 'available',
    publicEmail: '',
    publicPhone: '',
    publicWhatsapp: '',
    website: '',
    socialLinks: [],
    businessType: '',
    openingHours: '',
    branches: [],
    customFields: [],
    sectionOrder: ALL_SECTION_IDS.map((s) => s.id),
    hiddenSections: [],
    visibility: 'public',
    publicationStatus: 'draft',
  };
}

export function ProfileBuilderPage() {
  const { user, route, language, navigate, notify } = useApp();
  const [myProfiles, setMyProfiles] = useState<ProfileRecord[]>([]);
  const [activeId, setActiveId] = useState<string | null>(route.builderProfileId || null);
  const [draft, setDraft] = useState<Partial<ProfileRecord>>(
    emptyDraft(route.builderPresetType || 'professional')
  );
  const [skillInput, setSkillInput] = useState('');
  const [specInput, setSpecInput] = useState('');
  const [langInput, setLangInput] = useState('');
  const [industryInput, setIndustryInput] = useState('');
  const [serviceAreaInput, setServiceAreaInput] = useState('');
  const [saving, setSaving] = useState(false);

  // Nested persisted portfolio & services
  const [portfolio, setPortfolio] = useState<PortfolioItemDoc[]>([]);
  const [newPfTitle, setNewPfTitle] = useState('');
  const [newPfType, setNewPfType] = useState<PortfolioItemDoc['itemType']>('project');
  const [newPfDesc, setNewPfDesc] = useState('');
  const [newPfUrl, setNewPfUrl] = useState('');
  const [uploadingPf, setUploadingPf] = useState(false);

  const [services, setServices] = useState<ServiceItemDoc[]>([]);
  const [newSrvName, setNewSrvName] = useState('');
  const [newSrvDesc, setNewSrvDesc] = useState('');
  const [newSrvPrice, setNewSrvPrice] = useState('');
  const [newSrvCurrency, setNewSrvCurrency] = useState('PKR');
  const [newSrvModel, setNewSrvModel] = useState<NonNullable<ServiceItemDoc['pricingModel']>>('fixed');

  // Qualifications / Experience / Branches / Custom Fields temp inputs
  const [qTitle, setQTitle] = useState('');
  const [qInst, setQInst] = useState('');
  const [qYear, setQYear] = useState('');
  const [eRole, setERole] = useState('');
  const [eOrg, setEOrg] = useState('');
  const [ePeriod, setEPeriod] = useState('');
  const [bName, setBName] = useState('');
  const [bAddr, setBAddr] = useState('');
  const [bCity, setBCity] = useState('');
  const [cfLabel, setCfLabel] = useState('');
  const [cfType, setCfType] = useState<CustomFieldEntry['type']>('short_text');
  const [cfValue, setCfValue] = useState('');

  useEffect(() => {
    if (!user) return;
    fetchMyProfiles(user.uid).then((list) => {
      setMyProfiles(list);
    });
  }, [user]);

  useEffect(() => {
    if (!user || !activeId) return;
    fetchProfileById(activeId).then((rec) => {
      if (rec && rec.ownerUid === user.uid) {
        setDraft({
          ...emptyDraft(rec.profileType),
          ...rec,
          sectionOrder: rec.sectionOrder?.length ? rec.sectionOrder : ALL_SECTION_IDS.map((s) => s.id),
        });
      }
    });
    fetchPortfolioByProfile(activeId, true).then(setPortfolio).catch(() => {});
    fetchServicesByProfile(activeId).then(setServices).catch(() => {});
  }, [user, activeId]);

  const completeness = useMemo(() => {
    const checks = [
      Boolean(draft.displayName?.trim()),
      Boolean(draft.fullName?.trim()),
      Boolean(draft.biography?.trim()),
      Boolean(draft.professionNames?.length || draft.jobTitle?.trim()),
      Boolean(draft.skills?.length),
      Boolean(draft.countryCode),
      Boolean(draft.city?.trim()),
      Boolean(draft.publicEmail?.trim() || draft.publicPhone?.trim() || draft.website?.trim()),
      Boolean(draft.qualifications?.length || draft.experience?.length || portfolio.length),
      Boolean(services.length || draft.branches?.length),
    ];
    const done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
  }, [draft, portfolio.length, services.length]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center flex flex-col items-center gap-4">
        <h1 className="font-headline text-2xl font-bold">Sign In to Build Your Identity</h1>
        <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">
          Hunarmand creates an empty, private workspace owned exclusively by your account.
        </p>
        <button
          type="button"
          onClick={() => navigate({ view: 'auth', authTab: 'signup' })}
          className="px-5 py-2.5 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold"
        >
          Create Account or Sign In
        </button>
      </div>
    );
  }

  const update = <K extends keyof ProfileRecord>(key: K, value: ProfileRecord[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const toggleRoleType = (t: ProfileType) => {
    const cur = draft.profileTypes || [draft.profileType || 'individual'];
    const exists = cur.includes(t);
    const next = exists ? cur.filter((x) => x !== t) : [...cur, t];
    if (next.length === 0) return;
    setDraft((prev) => ({ ...prev, profileTypes: next, profileType: next[0] }));
  };

  const toggleHiddenSection = (secId: string) => {
    const hidden = draft.hiddenSections || [];
    const next = hidden.includes(secId) ? hidden.filter((s) => s !== secId) : [...hidden, secId];
    update('hiddenSections', next);
  };

  const moveSection = (secId: string, dir: -1 | 1) => {
    const order = [...(draft.sectionOrder || ALL_SECTION_IDS.map((s) => s.id))];
    const idx = order.indexOf(secId);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= order.length) return;
    [order[idx], order[target]] = [order[target], order[idx]];
    update('sectionOrder', order);
  };

  const handleCaptureGPS = () => {
    if (!navigator.geolocation) {
      notify('Geolocation not available in this browser.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDraft((prev) => ({
          ...prev,
          latitude: Number(pos.coords.latitude.toFixed(5)),
          longitude: Number(pos.coords.longitude.toFixed(5)),
        }));
        notify('Coordinates attached to your draft.', 'success');
      },
      () => notify('Unable to access GPS coordinates.', 'info')
    );
  };

  const handleSave = async (pubStatus: 'draft' | 'published') => {
    if (!draft.displayName?.trim()) {
      notify('Please enter a Display Name before saving.', 'error');
      return;
    }
    setSaving(true);
    try {
      const isNew = !activeId;
      const saved = await saveProfileRecord(
        user.uid,
        {
          ...draft,
          profileId: activeId || undefined,
          displayName: draft.displayName.trim(),
          profileType: draft.profileType || 'individual',
          publicationStatus: pubStatus,
        },
        isNew
      );
      setActiveId(saved.profileId);
      setDraft(saved);
      setMyProfiles((prev) => {
        const rest = prev.filter((p) => p.profileId !== saved.profileId);
        return [saved, ...rest];
      });
      notify(
        pubStatus === 'published'
          ? 'Profile published! It is now discoverable in real search results.'
          : 'Draft saved privately to your account.',
        'success'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProfile = async () => {
    if (!activeId) return;
    try {
      await deleteProfileRecord(activeId);
      setMyProfiles((prev) => prev.filter((p) => p.profileId !== activeId));
      setActiveId(null);
      setDraft(emptyDraft('professional'));
      setPortfolio([]);
      setServices([]);
      notify('Profile deleted permanently.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const handleAddSkill = async () => {
    const val = skillInput.trim();
    if (!val) return;
    if (!(draft.skills || []).includes(val)) {
      update('skills', [...(draft.skills || []), val]);
      createDynamicSkill(user.uid, val).catch(() => {});
    }
    setSkillInput('');
  };

  const handleUploadPortfolioFile = async (file: File) => {
    setUploadingPf(true);
    try {
      const url = await uploadUserAsset('portfolio', user.uid, file);
      setNewPfUrl(url);
      notify('File uploaded to Firebase Storage.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploadingPf(false);
    }
  };

  const handleAddPortfolio = async () => {
    if (!activeId) {
      notify('Save your draft profile first before adding portfolio items.', 'info');
      return;
    }
    if (!newPfTitle.trim()) return;
    const item = await createPortfolioItem(user.uid, activeId, {
      itemType: newPfType,
      title: newPfTitle,
      description: newPfDesc,
      mediaUrl: newPfUrl,
      visibility: 'public',
    });
    setPortfolio((prev) => [item, ...prev]);
    setNewPfTitle('');
    setNewPfDesc('');
    setNewPfUrl('');
    notify('Portfolio item saved.', 'success');
  };

  const handleAddService = async () => {
    if (!activeId) {
      notify('Save your draft profile first before adding services.', 'info');
      return;
    }
    if (!newSrvName.trim()) return;
    const srv = await createServiceItem(user.uid, activeId, {
      name: newSrvName,
      description: newSrvDesc,
      price: newSrvPrice,
      currency: newSrvCurrency,
      pricingModel: newSrvModel,
      deliveryMode: draft.deliveryMode || 'both',
      availability: 'Available',
      status: 'active',
    });
    setServices((prev) => [srv, ...prev]);
    setNewSrvName('');
    setNewSrvDesc('');
    setNewSrvPrice('');
    notify('Service offering saved.', 'success');
  };

  const orderedSections = draft.sectionOrder?.length
    ? draft.sectionOrder
    : ALL_SECTION_IDS.map((s) => s.id);
  const hiddenSet = new Set(draft.hiddenSections || []);

  return (
    <div className="max-w-7xl w-full mx-auto px-4 md:px-8 py-6 flex flex-col gap-6">
      {/* Builder Toolbar */}
      <div className="p-4 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-headline text-xl font-bold">Universal Profile Builder</h1>
          <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
            {draft.publicationStatus === 'published' ? 'Published' : 'Draft Mode'} ·{' '}
            {draft.verificationStatus === 'verified' ? 'Verified' : 'Unverified by default'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {myProfiles.length > 0 && (
            <select
              aria-label="Switch profile to edit"
              value={activeId || ''}
              onChange={(e) => {
                const val = e.target.value;
                if (!val) {
                  setActiveId(null);
                  setDraft(emptyDraft('professional'));
                  setPortfolio([]);
                  setServices([]);
                } else {
                  setActiveId(val);
                }
              }}
              className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold"
            >
              <option value="">+ New Empty Profile</option>
              {myProfiles.map((p) => (
                <option key={p.profileId} value={p.profileId}>
                  {p.displayName} ({p.publicationStatus})
                </option>
              ))}
            </select>
          )}
          {activeId && (
            <button
              type="button"
              onClick={() => navigate({ view: 'profile', profileId: activeId })}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Preview</span>
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#C4C6CF] dark:border-[#314257] bg-[#EFF4FF] dark:bg-[#1B2B3F] text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving || !draft.displayName?.trim()}
            onClick={() => handleSave('published')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-xs font-semibold disabled:opacity-40"
          >
            <span>{saving ? 'Saving...' : 'Publish'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar */}
        <aside className="lg:col-span-4 flex flex-col gap-5">
          {/* Completeness */}
          <section className="p-5 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-sm font-semibold">Profile Completeness</h2>
              <span className="font-mono text-sm font-bold text-[#00142F] dark:text-[#B0C8F1] tabular-nums">
                {completeness}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#E5EEFF] dark:bg-[#1B2B3F] overflow-hidden">
              <div
                className="h-full bg-[#006C4E] dark:bg-[#7BD8B1] rounded-full transition-all"
                style={{ width: `${completeness}%` }}
              />
            </div>
            <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
              {completeness === 0
                ? 'No fields completed yet. Add your personal identity, profession, and location to prepare for publication.'
                : 'Based strictly on the real information you have entered.'}
            </p>
          </section>

          {/* Multi-role Types */}
          <section className="p-5 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-3">
            <h2 className="font-title text-sm font-semibold">Account &amp; Profile Types</h2>
            <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
              Select one or multiple roles under this identity:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ALL_PROFILE_TYPES.map((pt) => {
                const active = (draft.profileTypes || [draft.profileType]).includes(pt);
                return (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => toggleRoleType(pt)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152] border-transparent'
                        : 'bg-white dark:bg-[#0B1C30] text-[#44474E] dark:text-[#C4C6CF] border-[#C4C6CF] dark:border-[#314257]'
                    }`}
                  >
                    {PROFILE_TYPE_LABELS[pt]?.[language] || pt}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section Manager */}
          <section className="p-5 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-3">
            <h2 className="font-title text-sm font-semibold">Modular Sections</h2>
            <ul className="flex flex-col gap-2">
              {orderedSections.map((secId, idx) => {
                const meta = ALL_SECTION_IDS.find((s) => s.id === secId);
                if (!meta) return null;
                const isHidden = hiddenSet.has(secId);
                return (
                  <li
                    key={secId}
                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-[#EFF4FF] dark:bg-[#1B2B3F]"
                  >
                    <span className={`text-xs font-semibold truncate ${isHidden ? 'opacity-50 line-through' : ''}`}>
                      {idx + 1}. {meta.label.replace(/^\d+\.\s*/, '')}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label={`Move ${meta.label} up`}
                        onClick={() => moveSection(secId, -1)}
                        className="p-1 hover:text-[#006C4E]"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${meta.label} down`}
                        onClick={() => moveSection(secId, 1)}
                        className="p-1 hover:text-[#006C4E]"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      {secId !== 'identity' && (
                        <button
                          type="button"
                          aria-label={isHidden ? 'Show section' : 'Hide section'}
                          onClick={() => toggleHiddenSection(secId)}
                          className="p-1 hover:text-[#006C4E]"
                        >
                          {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            <label className="flex items-center justify-between gap-2 pt-2 border-t border-[#C4C6CF]/60 dark:border-[#314257] text-xs font-semibold">
              <span>Profile Visibility</span>
              <select
                value={draft.visibility || 'public'}
                onChange={(e) => update('visibility', e.target.value as 'public' | 'private')}
                className="px-2 py-1 rounded bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257]"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </label>

            {activeId && (
              <button
                type="button"
                onClick={handleDeleteProfile}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md border border-[#BA1A1A]/40 text-[#BA1A1A] dark:text-[#FFB4AB] text-xs font-semibold hover:bg-[#FFDAD6]/40"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Delete Profile</span>
              </button>
            )}
          </section>
        </aside>

        {/* Right Modular Builder Canvas */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {orderedSections.map((secId) => {
            if (hiddenSet.has(secId)) return null;

            if (secId === 'identity') {
              return (
                <section
                  key={secId}
                  className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4"
                >
                  <h2 className="font-headline text-lg font-bold border-b border-[#C4C6CF] dark:border-[#314257] pb-2">
                    Identity
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Full Name / Entity Name</span>
                      <input
                        type="text"
                        value={draft.fullName || ''}
                        onChange={(e) => update('fullName', e.target.value)}
                        placeholder="Enter your real name or entity name"
                        className="px-3.5 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Display Name *</span>
                      <input
                        type="text"
                        value={draft.displayName || ''}
                        onChange={(e) => update('displayName', e.target.value)}
                        placeholder="How your name appears publicly"
                        className="px-3.5 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                    </label>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold">Short Headline / Introduction</span>
                    <input
                      type="text"
                      value={draft.headline || ''}
                      onChange={(e) => update('headline', e.target.value)}
                      placeholder="Concise summary of your work or mission"
                      className="px-3.5 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold">Biography</span>
                    <textarea
                      rows={3}
                      value={draft.biography || ''}
                      onChange={(e) => update('biography', e.target.value)}
                      placeholder="Describe your background, work, or mission in your own words"
                      className="px-3.5 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                    />
                  </label>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold">Languages</span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={langInput}
                        onChange={(e) => setLangInput(e.target.value)}
                        placeholder="e.g., Urdu, English, Punjabi, Arabic"
                        className="flex-1 px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!langInput.trim()) return;
                          update('languages', [...(draft.languages || []), langInput.trim()]);
                          setLangInput('');
                        }}
                        className="px-3 py-2 rounded-md bg-[#EFF4FF] dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold"
                      >
                        Add
                      </button>
                    </div>
                    {(draft.languages || []).length > 0 && (
                      <div className="flex flex-wrap gap-2 text-xs text-[#44474E] dark:text-[#C4C6CF]">
                        {(draft.languages || []).map((l, i) => (
                          <button
                            key={`${l}_${i}`}
                            type="button"
                            onClick={() =>
                              update(
                                'languages',
                                (draft.languages || []).filter((_, idx) => idx !== i)
                              )
                            }
                            className="hover:line-through"
                          >
                            {l} ×
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              );
            }

            if (secId === 'profession') {
              return (
                <section
                  key={secId}
                  className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4"
                >
                  <h2 className="font-headline text-lg font-bold border-b border-[#C4C6CF] dark:border-[#314257] pb-2">
                    Dynamic Profession, Industry &amp; Skills
                  </h2>
                  <DynamicProfessionSelector
                    selectedNames={draft.professionNames || []}
                    selectedIds={draft.professionIds || []}
                    onChange={(names, ids) =>
                      setDraft((prev) => ({ ...prev, professionNames: names, professionIds: ids }))
                    }
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Custom Job Title</span>
                      <input
                        type="text"
                        value={draft.jobTitle || ''}
                        onChange={(e) => update('jobTitle', e.target.value)}
                        placeholder="Your exact role or title"
                        className="px-3.5 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Years of Experience</span>
                      <input
                        type="number"
                        min={0}
                        max={70}
                        value={draft.yearsExperience ?? 0}
                        onChange={(e) => update('yearsExperience', Number(e.target.value) || 0)}
                        className="px-3.5 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm tabular-nums"
                      />
                    </label>
                  </div>

                  {/* Industry / Specializations / Skills */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold">Industries</span>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={industryInput}
                          onChange={(e) => setIndustryInput(e.target.value)}
                          placeholder="Add industry"
                          className="flex-1 min-w-0 px-2.5 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!industryInput.trim()) return;
                            update('industryNames', [...(draft.industryNames || []), industryInput.trim()]);
                            setIndustryInput('');
                          }}
                          className="px-2.5 py-2 rounded-md bg-[#EFF4FF] dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                        {(draft.industryNames || []).join(' · ')}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold">Specializations</span>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={specInput}
                          onChange={(e) => setSpecInput(e.target.value)}
                          placeholder="Add specialization"
                          className="flex-1 min-w-0 px-2.5 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!specInput.trim()) return;
                            update('specializations', [...(draft.specializations || []), specInput.trim()]);
                            setSpecInput('');
                          }}
                          className="px-2.5 py-2 rounded-md bg-[#EFF4FF] dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                        {(draft.specializations || []).join(' · ')}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold">Skills</span>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          placeholder="Add skill"
                          className="flex-1 min-w-0 px-2.5 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                        />
                        <button
                          type="button"
                          onClick={handleAddSkill}
                          className="px-2.5 py-2 rounded-md bg-[#EFF4FF] dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                        {(draft.skills || []).join(' · ')}
                      </div>
                    </div>
                  </div>

                  {/* Qualifications & Experience */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#C4C6CF]/50 dark:border-[#314257]">
                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-semibold">Qualifications &amp; Education</span>
                      <div className="flex flex-col gap-2">
                        <input
                          type="text"
                          value={qTitle}
                          onChange={(e) => setQTitle(e.target.value)}
                          placeholder="Degree / Certificate title"
                          className="px-3 py-1.5 rounded bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={qInst}
                            onChange={(e) => setQInst(e.target.value)}
                            placeholder="Institution"
                            className="flex-1 px-3 py-1.5 rounded bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                          />
                          <input
                            type="text"
                            value={qYear}
                            onChange={(e) => setQYear(e.target.value)}
                            placeholder="Year"
                            className="w-20 px-2 py-1.5 rounded bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (!qTitle.trim()) return;
                            const item: QualificationItem = {
                              id: `${Date.now()}`,
                              title: qTitle.trim(),
                              institution: qInst.trim(),
                              year: qYear.trim(),
                            };
                            update('qualifications', [...(draft.qualifications || []), item]);
                            setQTitle('');
                            setQInst('');
                            setQYear('');
                          }}
                          className="self-start text-xs font-semibold text-[#006C4E] dark:text-[#7BD8B1] hover:underline"
                        >
                          + Add Qualification
                        </button>
                      </div>
                      {(draft.qualifications || []).map((q) => (
                        <div key={q.id} className="text-xs flex justify-between gap-2">
                          <span>
                            {q.title} — {q.institution} ({q.year})
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              update(
                                'qualifications',
                                (draft.qualifications || []).filter((x) => x.id !== q.id)
                              )
                            }
                            className="text-[#BA1A1A]"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-semibold">Experience History</span>
                      <div className="flex flex-col gap-2">
                        <input
                          type="text"
                          value={eRole}
                          onChange={(e) => setERole(e.target.value)}
                          placeholder="Role / Position"
                          className="px-3 py-1.5 rounded bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={eOrg}
                            onChange={(e) => setEOrg(e.target.value)}
                            placeholder="Employer / Self"
                            className="flex-1 px-3 py-1.5 rounded bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                          />
                          <input
                            type="text"
                            value={ePeriod}
                            onChange={(e) => setEPeriod(e.target.value)}
                            placeholder="Period"
                            className="w-24 px-2 py-1.5 rounded bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (!eRole.trim()) return;
                            const item: ExperienceItem = {
                              id: `${Date.now()}`,
                              role: eRole.trim(),
                              organization: eOrg.trim(),
                              period: ePeriod.trim(),
                              description: '',
                            };
                            update('experience', [...(draft.experience || []), item]);
                            setERole('');
                            setEOrg('');
                            setEPeriod('');
                          }}
                          className="self-start text-xs font-semibold text-[#006C4E] dark:text-[#7BD8B1] hover:underline"
                        >
                          + Add Experience
                        </button>
                      </div>
                      {(draft.experience || []).map((ex) => (
                        <div key={ex.id} className="text-xs flex justify-between gap-2">
                          <span>
                            {ex.role} — {ex.organization} ({ex.period})
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              update(
                                'experience',
                                (draft.experience || []).filter((x) => x.id !== ex.id)
                              )
                            }
                            className="text-[#BA1A1A]"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            }

            if (secId === 'portfolio') {
              return (
                <section
                  key={secId}
                  className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4"
                >
                  <h2 className="font-headline text-lg font-bold border-b border-[#C4C6CF] dark:border-[#314257] pb-2">
                    Portfolio, Projects &amp; Certificates
                  </h2>
                  {!activeId ? (
                    <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                      Save your draft profile first to attach portfolio projects, images, or certificates.
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={newPfTitle}
                          onChange={(e) => setNewPfTitle(e.target.value)}
                          placeholder="Item title"
                          className="sm:col-span-2 px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                        />
                        <select
                          value={newPfType}
                          onChange={(e) => setNewPfType(e.target.value as PortfolioItemDoc['itemType'])}
                          className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                        >
                          <option value="project">Project</option>
                          <option value="certificate">Certificate</option>
                          <option value="image">Image</option>
                          <option value="document">Document</option>
                          <option value="publication">Publication</option>
                          <option value="achievement">Achievement</option>
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        value={newPfDesc}
                        onChange={(e) => setNewPfDesc(e.target.value)}
                        placeholder="Short description"
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold cursor-pointer hover:bg-[#EFF4FF] dark:hover:bg-[#1B2B3F]">
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{uploadingPf ? 'Uploading...' : 'Upload File'}</span>
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadPortfolioFile(file);
                            }}
                          />
                        </label>
                        <input
                          type="url"
                          value={newPfUrl}
                          onChange={(e) => setNewPfUrl(e.target.value)}
                          placeholder="Or paste media/document URL"
                          className="flex-1 min-w-[200px] px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                        />
                        <button
                          type="button"
                          onClick={handleAddPortfolio}
                          className="px-4 py-2 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-xs font-semibold"
                        >
                          Add Item
                        </button>
                      </div>
                      {portfolio.length > 0 && (
                        <div className="divide-y divide-[#C4C6CF]/50 dark:divide-[#314257]">
                          {portfolio.map((item) => (
                            <div key={item.itemId} className="py-2.5 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="text-sm font-semibold truncate">{item.title}</div>
                                <div className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                                  {item.itemType}
                                  {item.description ? ` · ${item.description}` : ''}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={async () => {
                                  await deletePortfolioItem(item.itemId);
                                  setPortfolio((prev) => prev.filter((p) => p.itemId !== item.itemId));
                                }}
                                className="text-xs text-[#BA1A1A] hover:underline shrink-0"
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </section>
              );
            }

            if (secId === 'services') {
              return (
                <section
                  key={secId}
                  className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4"
                >
                  <h2 className="font-headline text-lg font-bold border-b border-[#C4C6CF] dark:border-[#314257] pb-2">
                    Services &amp; Pricing
                  </h2>
                  {!activeId ? (
                    <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                      Save your draft profile first to configure services and pricing.
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <input
                          type="text"
                          value={newSrvName}
                          onChange={(e) => setNewSrvName(e.target.value)}
                          placeholder="Service name"
                          className="sm:col-span-5 px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                        />
                        <input
                          type="text"
                          value={newSrvPrice}
                          onChange={(e) => setNewSrvPrice(e.target.value)}
                          placeholder="Price (optional)"
                          className="sm:col-span-3 px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                        />
                        <select
                          value={newSrvCurrency}
                          onChange={(e) => setNewSrvCurrency(e.target.value)}
                          className="sm:col-span-2 px-2 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                        >
                          {CURRENCY_CODES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <select
                          value={newSrvModel}
                          onChange={(e) =>
                            setNewSrvModel(e.target.value as NonNullable<ServiceItemDoc['pricingModel']>)
                          }
                          className="sm:col-span-2 px-2 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                        >
                          <option value="fixed">Fixed</option>
                          <option value="hourly">Hourly</option>
                          <option value="project">Project</option>
                          <option value="consultation">Consultation</option>
                          <option value="quote">By Quote</option>
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newSrvDesc}
                          onChange={(e) => setNewSrvDesc(e.target.value)}
                          placeholder="Service description and conditions"
                          className="flex-1 px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                        />
                        <button
                          type="button"
                          onClick={handleAddService}
                          className="px-4 py-2 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-xs font-semibold"
                        >
                          Add Service
                        </button>
                      </div>
                      {services.length > 0 && (
                        <div className="divide-y divide-[#C4C6CF]/50 dark:divide-[#314257]">
                          {services.map((srv) => (
                            <div key={srv.serviceId} className="py-2.5 flex items-center justify-between gap-2">
                              <div>
                                <div className="text-sm font-semibold">
                                  {srv.name}{' '}
                                  {srv.price ? `— ${srv.currency} ${srv.price} (${srv.pricingModel})` : `— ${srv.pricingModel}`}
                                </div>
                                {srv.description && (
                                  <div className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                                    {srv.description}
                                  </div>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteServiceItem(srv.serviceId);
                                  setServices((prev) => prev.filter((s) => s.serviceId !== srv.serviceId));
                                }}
                                className="text-xs text-[#BA1A1A] hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </section>
              );
            }

            if (secId === 'location') {
              return (
                <section
                  key={secId}
                  className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between border-b border-[#C4C6CF] dark:border-[#314257] pb-2">
                    <h2 className="font-headline text-lg font-bold">Location &amp; Service Area</h2>
                    <button
                      type="button"
                      onClick={handleCaptureGPS}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006C4E] dark:text-[#7BD8B1] hover:underline"
                    >
                      <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Capture GPS</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Country</span>
                      <select
                        value={draft.countryCode || ''}
                        onChange={(e) => {
                          const code = e.target.value;
                          const country = WORLD_COUNTRIES.find((c) => c.code === code);
                          setDraft((prev) => ({
                            ...prev,
                            countryCode: code,
                            countryName: country?.name || '',
                          }));
                        }}
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      >
                        <option value="">Select Country</option>
                        {WORLD_COUNTRIES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Province / State / Region</span>
                      <input
                        type="text"
                        value={draft.provinceOrState || ''}
                        onChange={(e) => update('provinceOrState', e.target.value)}
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">District</span>
                      <input
                        type="text"
                        value={draft.district || ''}
                        onChange={(e) => update('district', e.target.value)}
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">City</span>
                      <input
                        type="text"
                        value={draft.city || ''}
                        onChange={(e) => update('city', e.target.value)}
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Locality / Area</span>
                      <input
                        type="text"
                        value={draft.locality || ''}
                        onChange={(e) => update('locality', e.target.value)}
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Delivery Mode</span>
                      <select
                        value={draft.deliveryMode || 'both'}
                        onChange={(e) => update('deliveryMode', e.target.value as DeliveryMode)}
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      >
                        <option value="onsite">On-site / In-person</option>
                        <option value="remote">Remote / Online</option>
                        <option value="both">Both On-site &amp; Remote</option>
                      </select>
                    </label>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#44474E] dark:text-[#C4C6CF]">
                    <span className="font-mono tabular-nums">
                      GPS:{' '}
                      {typeof draft.latitude === 'number' && typeof draft.longitude === 'number'
                        ? `${draft.latitude}, ${draft.longitude}`
                        : 'Not captured'}
                    </span>
                    <div className="flex-1 flex gap-2 min-w-[200px]">
                      <input
                        type="text"
                        value={serviceAreaInput}
                        onChange={(e) => setServiceAreaInput(e.target.value)}
                        placeholder="Add approved service area"
                        className="flex-1 px-3 py-1.5 rounded bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!serviceAreaInput.trim()) return;
                          update('serviceAreas', [...(draft.serviceAreas || []), serviceAreaInput.trim()]);
                          setServiceAreaInput('');
                        }}
                        className="px-3 py-1.5 rounded bg-[#EFF4FF] dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257] font-semibold"
                      >
                        Add Area
                      </button>
                    </div>
                  </div>
                  {(draft.serviceAreas || []).length > 0 && (
                    <div className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                      Service areas: {(draft.serviceAreas || []).join(' · ')}
                    </div>
                  )}
                </section>
              );
            }

            if (secId === 'contact') {
              return (
                <section
                  key={secId}
                  className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4"
                >
                  <h2 className="font-headline text-lg font-bold border-b border-[#C4C6CF] dark:border-[#314257] pb-2">
                    Public Contact Channels (Owner-Approved Only)
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Public Email</span>
                      <input
                        type="email"
                        value={draft.publicEmail || ''}
                        onChange={(e) => update('publicEmail', e.target.value)}
                        placeholder="Leave blank to keep private"
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Public Phone</span>
                      <input
                        type="tel"
                        value={draft.publicPhone || ''}
                        onChange={(e) => update('publicPhone', e.target.value)}
                        placeholder="International format"
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">WhatsApp Number</span>
                      <input
                        type="tel"
                        value={draft.publicWhatsapp || ''}
                        onChange={(e) => update('publicWhatsapp', e.target.value)}
                        placeholder="Optional WhatsApp contact"
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Website</span>
                      <input
                        type="url"
                        value={draft.website || ''}
                        onChange={(e) => update('website', e.target.value)}
                        placeholder="https://..."
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Availability Status</span>
                      <select
                        value={draft.availability || 'available'}
                        onChange={(e) => update('availability', e.target.value as AvailabilityStatus)}
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      >
                        <option value="available">Available</option>
                        <option value="by_appointment">By Appointment</option>
                        <option value="busy">Limited / Busy</option>
                        <option value="unavailable">Unavailable</option>
                      </select>
                    </label>
                  </div>
                </section>
              );
            }

            if (secId === 'business') {
              return (
                <section
                  key={secId}
                  className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4"
                >
                  <h2 className="font-headline text-lg font-bold border-b border-[#C4C6CF] dark:border-[#314257] pb-2">
                    Business / Organization Details &amp; Branches
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Business / Organization Type</span>
                      <input
                        type="text"
                        value={draft.businessType || ''}
                        onChange={(e) => update('businessType', e.target.value)}
                        placeholder="e.g., Clinic, Shop, School, Workshop"
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Opening Hours</span>
                      <input
                        type="text"
                        value={draft.openingHours || ''}
                        onChange={(e) => update('openingHours', e.target.value)}
                        placeholder="e.g., Mon–Sat 9:00 AM – 6:00 PM"
                        className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                      />
                    </label>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold">Authorized Business Address (Public Only)</span>
                    <input
                      type="text"
                      value={draft.businessAddress || ''}
                      onChange={(e) => update('businessAddress', e.target.value)}
                      placeholder="Do not enter a private residential address"
                      className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                    />
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={bName}
                      onChange={(e) => setBName(e.target.value)}
                      placeholder="Branch name"
                      className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                    />
                    <input
                      type="text"
                      value={bAddr}
                      onChange={(e) => setBAddr(e.target.value)}
                      placeholder="Branch address"
                      className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={bCity}
                        onChange={(e) => setBCity(e.target.value)}
                        placeholder="City"
                        className="flex-1 min-w-0 px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!bName.trim()) return;
                          const br: BranchItem = {
                            id: `${Date.now()}`,
                            name: bName.trim(),
                            address: bAddr.trim(),
                            city: bCity.trim(),
                          };
                          update('branches', [...(draft.branches || []), br]);
                          setBName('');
                          setBAddr('');
                          setBCity('');
                        }}
                        className="px-3 py-2 rounded-md bg-[#EFF4FF] dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                  {(draft.branches || []).map((br) => (
                    <div key={br.id} className="text-xs flex justify-between gap-2">
                      <span>
                        {br.name} — {[br.address, br.city].filter(Boolean).join(', ')}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            'branches',
                            (draft.branches || []).filter((x) => x.id !== br.id)
                          )
                        }
                        className="text-[#BA1A1A]"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </section>
              );
            }

            if (secId === 'custom') {
              return (
                <section
                  key={secId}
                  className="p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4"
                >
                  <h2 className="font-headline text-lg font-bold border-b border-[#C4C6CF] dark:border-[#314257] pb-2">
                    Universal Custom Fields
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={cfLabel}
                      onChange={(e) => setCfLabel(e.target.value)}
                      placeholder="Field label"
                      className="sm:col-span-4 px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                    />
                    <select
                      value={cfType}
                      onChange={(e) => setCfType(e.target.value as CustomFieldEntry['type'])}
                      className="sm:col-span-3 px-2 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                    >
                      <option value="short_text">Short Text</option>
                      <option value="long_text">Long Text</option>
                      <option value="number">Number</option>
                      <option value="date">Date</option>
                      <option value="url">URL</option>
                      <option value="email">Email</option>
                      <option value="phone">Phone</option>
                      <option value="boolean">Yes / No</option>
                      <option value="location">Location</option>
                    </select>
                    <input
                      type="text"
                      value={cfValue}
                      onChange={(e) => setCfValue(e.target.value)}
                      placeholder="Value"
                      className="sm:col-span-3 px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!cfLabel.trim()) return;
                        const entry: CustomFieldEntry = {
                          id: `${Date.now()}`,
                          label: cfLabel.trim(),
                          type: cfType,
                          value: cfValue.trim(),
                          visible: true,
                        };
                        update('customFields', [...(draft.customFields || []), entry]);
                        setCfLabel('');
                        setCfValue('');
                      }}
                      className="sm:col-span-2 px-3 py-2 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-xs font-semibold"
                    >
                      Add
                    </button>
                  </div>
                  {(draft.customFields || []).map((cf) => (
                    <div key={cf.id} className="text-xs flex items-center justify-between gap-3 py-1 border-b border-[#C4C6CF]/40 dark:border-[#314257]">
                      <span>
                        <strong>{cf.label}</strong> ({cf.type}): {cf.value}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            update(
                              'customFields',
                              (draft.customFields || []).map((x) =>
                                x.id === cf.id ? { ...x, visible: !x.visible } : x
                              )
                            )
                          }
                          className="text-[#006C4E] dark:text-[#7BD8B1]"
                        >
                          {cf.visible ? 'Public' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            update(
                              'customFields',
                              (draft.customFields || []).filter((x) => x.id !== cf.id)
                            )
                          }
                          className="text-[#BA1A1A]"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </section>
              );
            }

            return null;
          })}
        </div>
      </div>
    </div>
  );
}
