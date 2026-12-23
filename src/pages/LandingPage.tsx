import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Globe,
  Hammer,
  Landmark,
  LocateFixed,
  MapPin,
  PackageOpen,
  Search,
  Store,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DynamicProfessionSelector } from '../components/DynamicProfessionSelector';

const HERO_IMG_SRC = '/src/assets/images/hero_connectivity_1798053608185.jpg';

export function LandingPage() {
  const { user, t, navigate, notify } = useApp();
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [scope, setScope] = useState('all');
  const [previewProfs, setPreviewProfs] = useState<string[]>([]);
  const [imgFailed, setImgFailed] = useState(false);

  const scopes = [
    { id: 'all', label: t.scopeAll },
    { id: 'profession', label: t.scopeProfession },
    { id: 'skill', label: t.scopeSkill },
    { id: 'service', label: t.scopeService },
    { id: 'business', label: t.scopeBusiness },
    { id: 'industry', label: t.scopeIndustry },
  ];

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate({
      view: 'search',
      searchQuery: query.trim(),
      searchLocation: location.trim(),
      searchScope: scope,
    });
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      notify('Geolocation is not supported in this browser.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
        setLocation(coords);
        notify('Current coordinates captured for discovery search.', 'success');
      },
      () => {
        notify('Location access denied. You can type your country or city manually.', 'info');
      }
    );
  };

  const handleStartRole = (presetType: 'individual' | 'business' | 'organization') => {
    if (!user) {
      navigate({ view: 'auth', authTab: 'signup', builderPresetType: presetType });
    } else {
      navigate({ view: 'builder', builderPresetType: presetType });
    }
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="bg-white dark:bg-[#0B1C30] border-b border-[#C4C6CF] dark:border-[#314257]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center gap-6">
              <div className="inline-flex items-center gap-2 self-start text-xs font-semibold text-[#006C4E] dark:text-[#7BD8B1]">
                <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.heroBadge}</span>
              </div>

              <h1 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.15] text-[#0B1C30] dark:text-[#D3E4FE] text-balance">
                {t.heroHeading}
              </h1>

              <p className="text-base leading-relaxed text-[#44474E] dark:text-[#C4C6CF] max-w-2xl">
                {t.heroSubtext}
              </p>

              {/* Dual Search Interface */}
              <form
                onSubmit={handleSearch}
                className="p-4 rounded-xl bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] shadow-sm flex flex-col gap-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-6 flex flex-col gap-1">
                    <label
                      htmlFor="hero-query"
                      className="text-xs font-semibold text-[#0B1C30] dark:text-[#D3E4FE]"
                    >
                      {t.searchAnythingLabel}
                    </label>
                    <div className="relative flex items-center">
                      <Search
                        className="w-4 h-4 text-[#44474E] dark:text-[#C4C6CF] absolute start-3 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="hero-query"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t.searchAnythingPlaceholder}
                        className="w-full ps-9 pe-3 py-2.5 rounded-md bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] text-sm text-[#0B1C30] dark:text-[#D3E4FE] placeholder:text-[#44474E] dark:placeholder:text-[#8E9199] focus:border-[#006C4E] focus:outline-none focus:ring-2 focus:ring-[#006C4E]/20"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-4 flex flex-col gap-1">
                    <label
                      htmlFor="hero-location"
                      className="text-xs font-semibold text-[#0B1C30] dark:text-[#D3E4FE]"
                    >
                      {t.locationLabel}
                    </label>
                    <div className="relative flex items-center">
                      <MapPin
                        className="w-4 h-4 text-[#44474E] dark:text-[#C4C6CF] absolute start-3 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="hero-location"
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder={t.locationPlaceholder}
                        className="w-full ps-9 pe-9 py-2.5 rounded-md bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] text-sm text-[#0B1C30] dark:text-[#D3E4FE] placeholder:text-[#44474E] dark:placeholder:text-[#8E9199] focus:border-[#006C4E] focus:outline-none focus:ring-2 focus:ring-[#006C4E]/20"
                      />
                      <button
                        type="button"
                        onClick={handleUseMyLocation}
                        title={t.useMyLocation}
                        aria-label={t.useMyLocation}
                        className="absolute end-2 p-1 rounded text-[#006C4E] dark:text-[#7BD8B1] hover:bg-[#EFF4FF] dark:hover:bg-[#1B2B3F]"
                      >
                        <LocateFixed className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="md:col-span-2 flex items-end">
                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                    >
                      {t.searchBtn}
                    </button>
                  </div>
                </div>

                {/* Interactive Scope Filter Controls */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-xs text-[#44474E] dark:text-[#C4C6CF] me-1">
                    {t.filterScope}
                  </span>
                  {scopes.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setScope(item.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                        scope === item.id
                          ? 'bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152]'
                          : 'bg-white dark:bg-[#102034] text-[#44474E] dark:text-[#C4C6CF] border border-[#C4C6CF] dark:border-[#314257] hover:border-[#006C4E]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </form>
            </div>

            {/* Hero Connectivity Illustration */}
            <div className="lg:col-span-5 flex">
              <div className="w-full rounded-xl overflow-hidden border border-[#C4C6CF] dark:border-[#314257] bg-[#EFF4FF] dark:bg-[#102034] p-3 flex items-center justify-center">
                {!imgFailed ? (
                  <img
                    src={HERO_IMG_SRC}
                    alt="Global network illustrating connected professions, skills, industries, and places on Hunarmand"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover rounded-lg aspect-[4/3]"
                  />
                ) : (
                  <div className="w-full aspect-[4/3] rounded-lg bg-[#EFF4FF] dark:bg-[#1B2B3F] flex flex-col items-center justify-center gap-2 text-center p-6">
                    <Globe className="w-12 h-12 text-[#006C4E] dark:text-[#7BD8B1]" />
                    <span className="font-headline font-bold text-[#0B1C30] dark:text-[#D3E4FE]">
                      {t.brand}
                    </span>
                    <span className="text-xs text-[#44474E] dark:text-[#C4C6CF]">{t.tagline}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Discovery Pathways */}
      <section className="max-w-7xl w-full mx-auto px-4 md:px-8 py-12 lg:py-16">
        <div className="flex flex-col gap-2 mb-8">
          <h2 className="font-headline text-2xl sm:text-3xl font-bold text-[#0B1C30] dark:text-[#D3E4FE]">
            {t.exploreNetworkTitle}
          </h2>
          <p className="text-sm text-[#44474E] dark:text-[#C4C6CF] max-w-2xl">
            {t.exploreNetworkSub}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          <button
            type="button"
            onClick={() => navigate({ view: 'search', entityFilter: 'professional' })}
            className="text-start flex flex-col justify-between gap-4 p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] hover:border-[#006C4E] dark:hover:border-[#7BD8B1] transition-colors"
          >
            <div className="flex flex-col gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#97F5CC] dark:bg-[#017756] text-[#003827] dark:text-[#9DFBD1]">
                <Users className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-title text-base font-semibold text-[#0B1C30] dark:text-[#D3E4FE]">
                {t.discoverProsTitle}
              </h3>
              <p className="text-xs leading-relaxed text-[#44474E] dark:text-[#C4C6CF]">
                {t.discoverProsDesc}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#006C4E] dark:text-[#7BD8B1]">
              <span>{t.discoverProsAction}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate({ view: 'search', entityFilter: 'business' })}
            className="text-start flex flex-col justify-between gap-4 p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] hover:border-[#006C4E] dark:hover:border-[#7BD8B1] transition-colors"
          >
            <div className="flex flex-col gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#97F5CC] dark:bg-[#017756] text-[#003827] dark:text-[#9DFBD1]">
                <Store className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-title text-base font-semibold text-[#0B1C30] dark:text-[#D3E4FE]">
                {t.discoverBizTitle}
              </h3>
              <p className="text-xs leading-relaxed text-[#44474E] dark:text-[#C4C6CF]">
                {t.discoverBizDesc}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#006C4E] dark:text-[#7BD8B1]">
              <span>{t.discoverBizAction}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate({ view: 'explorer', explorerTab: 'professions' })}
            className="text-start flex flex-col justify-between gap-4 p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] hover:border-[#006C4E] dark:hover:border-[#7BD8B1] transition-colors"
          >
            <div className="flex flex-col gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#97F5CC] dark:bg-[#017756] text-[#003827] dark:text-[#9DFBD1]">
                <Hammer className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-title text-base font-semibold text-[#0B1C30] dark:text-[#D3E4FE]">
                {t.discoverSkillsTitle}
              </h3>
              <p className="text-xs leading-relaxed text-[#44474E] dark:text-[#C4C6CF]">
                {t.discoverSkillsDesc}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#006C4E] dark:text-[#7BD8B1]">
              <span>{t.discoverSkillsAction}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate({ view: 'explorer', explorerTab: 'locations' })}
            className="text-start flex flex-col justify-between gap-4 p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] hover:border-[#006C4E] dark:hover:border-[#7BD8B1] transition-colors"
          >
            <div className="flex flex-col gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#97F5CC] dark:bg-[#017756] text-[#003827] dark:text-[#9DFBD1]">
                <Landmark className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-title text-base font-semibold text-[#0B1C30] dark:text-[#D3E4FE]">
                {t.discoverOrgsTitle}
              </h3>
              <p className="text-xs leading-relaxed text-[#44474E] dark:text-[#C4C6CF]">
                {t.discoverOrgsDesc}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#006C4E] dark:text-[#7BD8B1]">
              <span>{t.discoverOrgsAction}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>

      {/* Authentic Empty-State Discovery Guarantee */}
      <section className="max-w-7xl w-full mx-auto px-4 md:px-8 pb-12">
        <div className="p-6 md:p-8 rounded-xl bg-[#EFF4FF] dark:bg-[#102034] border border-dashed border-[#74777F] dark:border-[#8E9199] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-white dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257] text-[#00142F] dark:text-[#B0C8F1] shrink-0">
              <PackageOpen className="w-6 h-6" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="font-title text-lg font-semibold text-[#0B1C30] dark:text-[#D3E4FE]">
                {t.guaranteeTitle}
              </h2>
              <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">{t.guaranteeDesc}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleStartRole('individual')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold shrink-0 hover:opacity-90 whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>{t.guaranteeAction}</span>
          </button>
        </div>
      </section>

      {/* Create Your Professional Identity */}
      <section className="bg-white dark:bg-[#0B1C30] border-y border-[#C4C6CF] dark:border-[#314257]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 lg:py-16">
          <div className="flex flex-col gap-2 mb-8">
            <h2 className="font-headline text-2xl sm:text-3xl font-bold text-[#0B1C30] dark:text-[#D3E4FE]">
              {t.createIdentityTitle}
            </h2>
            <p className="text-sm text-[#44474E] dark:text-[#C4C6CF] max-w-2xl">
              {t.createIdentitySub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            <article className="flex flex-col justify-between gap-6 p-6 rounded-xl bg-[#F8F9FF] dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
              <div className="flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152]">
                  <BadgeCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-title text-lg font-semibold text-[#0B1C30] dark:text-[#D3E4FE]">
                  {t.joinIndividualTitle}
                </h3>
                <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">
                  {t.joinIndividualDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleStartRole('individual')}
                className="w-full py-2.5 px-4 rounded-md bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152] text-sm font-semibold hover:opacity-90"
              >
                {t.startIndividualBtn}
              </button>
            </article>

            <article className="flex flex-col justify-between gap-6 p-6 rounded-xl bg-[#F8F9FF] dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
              <div className="flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827]">
                  <Briefcase className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-title text-lg font-semibold text-[#0B1C30] dark:text-[#D3E4FE]">
                  {t.regBizTitle}
                </h3>
                <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">{t.regBizDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => handleStartRole('business')}
                className="w-full py-2.5 px-4 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold hover:opacity-90"
              >
                {t.regBizBtn}
              </button>
            </article>

            <article className="flex flex-col justify-between gap-6 p-6 rounded-xl bg-[#F8F9FF] dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
              <div className="flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#0F294A] text-[#D5E3FF]">
                  <Building2 className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-title text-lg font-semibold text-[#0B1C30] dark:text-[#D3E4FE]">
                  {t.regOrgTitle}
                </h3>
                <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">{t.regOrgDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => handleStartRole('organization')}
                className="w-full py-2.5 px-4 rounded-md bg-white dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257] text-[#0B1C30] dark:text-[#D3E4FE] text-sm font-semibold hover:bg-[#EFF4FF] dark:hover:bg-[#26364A]"
              >
                {t.regOrgBtn}
              </button>
            </article>
          </div>
        </div>
      </section>

      {/* Dynamic Profession Engine Showcase */}
      <section className="max-w-7xl w-full mx-auto px-4 md:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <h2 className="font-headline text-2xl sm:text-3xl font-bold text-[#0B1C30] dark:text-[#D3E4FE]">
              {t.dynamicProfTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[#44474E] dark:text-[#C4C6CF]">
              {t.dynamicProfDesc}
            </p>
            <ul className="flex flex-col gap-3 pt-2 text-sm text-[#0B1C30] dark:text-[#D3E4FE]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#006C4E] dark:text-[#7BD8B1] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t.dynamicProfBullet1}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#006C4E] dark:text-[#7BD8B1] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t.dynamicProfBullet2}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#006C4E] dark:text-[#7BD8B1] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t.dynamicProfBullet3}</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6 p-6 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#C4C6CF] dark:border-[#314257] pb-3">
              <span className="font-title text-base font-semibold text-[#0B1C30] dark:text-[#D3E4FE]">
                Dynamic Profession Selector
              </span>
              <span className="text-xs font-medium text-[#44474E] dark:text-[#C4C6CF]">
                Unverified Default
              </span>
            </div>
            <DynamicProfessionSelector
              selectedNames={previewProfs}
              onChange={(names) => setPreviewProfs(names)}
              onRequireAuth={() => navigate({ view: 'auth', authTab: 'signup' })}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
