import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Compass,
  Grid2x2,
  History,
  List,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Search,
  Star,
  X,
} from 'lucide-react';
import {
  clearSearchHistoryItem,
  fetchPublishedProfiles,
  fetchSearchHistory,
  saveSearchHistory,
} from '../lib/dataService';
import { computeHaversineKm } from '../lib/firebase';
import { PROFILE_TYPE_LABELS, WORLD_COUNTRIES } from '../lib/referenceData';
import { useApp } from '../context/AppContext';
import { VerificationBadge } from '../components/VerificationBadge';
import type { ProfileRecord, SearchHistoryDoc } from '../types';

export function SearchPage() {
  const { user, route, language, t, navigate, notify } = useApp();

  const [queryText, setQueryText] = useState(route.searchQuery || '');
  const [locationText, setLocationText] = useState(route.searchLocation || '');
  const [entityType, setEntityType] = useState(route.entityFilter || 'all');
  const [professionFilter, setProfessionFilter] = useState('');
  const [countryFilter, setCountryFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('');
  const [distanceKm, setDistanceKm] = useState('any');
  const [deliveryFilter, setDeliveryFilter] = useState('all');
  const [verifiedFilter, setVerifiedFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [minExperience, setMinExperience] = useState('0');
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [page, setPage] = useState(1);

  const [records, setRecords] = useState<ProfileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<SearchHistoryDoc[]>([]);

  const pageSize = 12;

  useEffect(() => {
    setQueryText(route.searchQuery || '');
    setLocationText(route.searchLocation || '');
    setEntityType(route.entityFilter || 'all');
  }, [route.searchQuery, route.searchLocation, route.entityFilter]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublishedProfiles(120)
      .then((docs) => {
        if (active) setRecords(docs);
      })
      .catch((err) => {
        notify(err instanceof Error ? err.message : 'Unable to fetch directory.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }
    fetchSearchHistory(user.uid)
      .then(setHistory)
      .catch(() => {});
  }, [user]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      notify('Geolocation is not supported in this browser.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationText(`${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`);
        notify('Current GPS coordinates applied for distance filtering.', 'success');
      },
      () => notify('Location permission unavailable. Use text filters instead.', 'info')
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    if (user && queryText.trim()) {
      await saveSearchHistory(user.uid, queryText, locationText, entityType);
      fetchSearchHistory(user.uid).then(setHistory).catch(() => {});
    }
  };

  const handleReset = () => {
    setQueryText('');
    setLocationText('');
    setEntityType('all');
    setProfessionFilter('');
    setCountryFilter('all');
    setCityFilter('');
    setDistanceKm('any');
    setDeliveryFilter('all');
    setVerifiedFilter('all');
    setAvailabilityFilter('all');
    setMinExperience('0');
    setSortBy('relevance');
    setPage(1);
  };

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const locQ = locationText.trim().toLowerCase();
    const profQ = professionFilter.trim().toLowerCase();
    const cityQ = cityFilter.trim().toLowerCase();
    const maxDist = distanceKm === 'any' ? null : Number(distanceKm);
    const minExpNum = Number(minExperience) || 0;

    const list = records
      .map((rec) => {
        const dist =
          userCoords && typeof rec.latitude === 'number' && typeof rec.longitude === 'number'
            ? computeHaversineKm(userCoords.lat, userCoords.lng, rec.latitude, rec.longitude)
            : null;
        return { rec, dist };
      })
      .filter(({ rec, dist }) => {
        if (entityType !== 'all') {
          const allTypes = rec.profileTypes?.length ? rec.profileTypes : [rec.profileType];
          if (entityType === 'professional') {
            if (!allTypes.some((t) => ['individual', 'professional', 'skilled_worker', 'freelancer'].includes(t)))
              return false;
          } else if (entityType === 'business') {
            if (!allTypes.includes('business')) return false;
          } else if (entityType === 'organization') {
            if (!allTypes.some((t) => ['organization', 'institution'].includes(t))) return false;
          }
        }
        if (countryFilter !== 'all' && rec.countryCode !== countryFilter) return false;
        if (deliveryFilter !== 'all' && rec.deliveryMode !== deliveryFilter) return false;
        if (verifiedFilter === 'verified' && rec.verificationStatus !== 'verified') return false;
        if (verifiedFilter === 'unverified' && rec.verificationStatus === 'verified') return false;
        if (availabilityFilter !== 'all' && rec.availability !== availabilityFilter) return false;
        if (minExpNum > 0 && (rec.yearsExperience || 0) < minExpNum) return false;
        if (maxDist !== null && (dist === null || dist > maxDist)) return false;

        if (q) {
          const haystack = [
            rec.displayName,
            rec.fullName,
            rec.headline,
            rec.jobTitle,
            rec.biography,
            rec.businessType,
            ...(rec.professionNames || []),
            ...(rec.industryNames || []),
            ...(rec.skills || []),
            ...(rec.specializations || []),
            ...(rec.searchKeywords || []),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        if (profQ) {
          const profHaystack = [
            rec.jobTitle,
            ...(rec.professionNames || []),
            ...(rec.industryNames || []),
            ...(rec.specializations || []),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!profHaystack.includes(profQ)) return false;
        }
        const locHaystack = [
          rec.countryName,
          rec.region,
          rec.provinceOrState,
          rec.district,
          rec.city,
          rec.locality,
          ...(rec.serviceAreas || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (cityQ && !locHaystack.includes(cityQ)) return false;
        if (locQ && !/^-?\d+\.\d+,\s*-?\d+\.\d+$/.test(locQ) && !locHaystack.includes(locQ)) {
          return false;
        }
        return true;
      });

    if (sortBy === 'distance') {
      list.sort((a, b) => (a.dist ?? 999999) - (b.dist ?? 999999));
    } else if (sortBy === 'verified') {
      list.sort(
        (a, b) =>
          (b.rec.verificationStatus === 'verified' ? 1 : 0) -
          (a.rec.verificationStatus === 'verified' ? 1 : 0)
      );
    } else if (sortBy === 'rating') {
      list.sort((a, b) => (b.rec.averageRating || 0) - (a.rec.averageRating || 0));
    } else if (sortBy === 'experience') {
      list.sort((a, b) => (b.rec.yearsExperience || 0) - (a.rec.yearsExperience || 0));
    }
    return list;
  }, [
    records,
    queryText,
    locationText,
    entityType,
    professionFilter,
    countryFilter,
    cityFilter,
    distanceKm,
    deliveryFilter,
    verifiedFilter,
    availabilityFilter,
    minExperience,
    sortBy,
    userCoords,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const geoProfiles = filtered.filter(
    ({ rec }) => typeof rec.latitude === 'number' && typeof rec.longitude === 'number'
  );
  const hasMapsKey = Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY);

  return (
    <div className="flex flex-col">
      {/* Search Bar Section */}
      <section className="bg-white dark:bg-[#0B1C30] border-b border-[#C4C6CF] dark:border-[#314257]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <h1 className="font-headline text-2xl font-bold text-[#0B1C30] dark:text-[#D3E4FE]">
              Universal Search &amp; Discovery
            </h1>
            <div className="flex items-center gap-2 text-xs text-[#44474E] dark:text-[#C4C6CF]">
              <History className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {history.length === 0 ? (
                <span>Search history: No recent queries</span>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  {history.slice(0, 3).map((item) => (
                    <span key={item.historyId} className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setQueryText(item.queryText);
                          setLocationText(item.locationText || '');
                        }}
                        className="underline hover:text-[#006C4E]"
                      >
                        {item.queryText}
                      </button>
                      <button
                        type="button"
                        aria-label="Remove history entry"
                        onClick={() => {
                          clearSearchHistoryItem(item.historyId);
                          setHistory((prev) => prev.filter((x) => x.historyId !== item.historyId));
                        }}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative flex items-center">
              <Search
                className="w-4 h-4 text-[#44474E] dark:text-[#C4C6CF] absolute start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                aria-label="Search Anything"
                placeholder="Search people, occupations, job titles, skills, services, businesses, or industries"
                className="w-full ps-9 pe-3 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm focus:border-[#006C4E] focus:outline-none focus:ring-2 focus:ring-[#006C4E]/20"
              />
            </div>
            <div className="md:col-span-4 relative flex items-center">
              <MapPin
                className="w-4 h-4 text-[#44474E] dark:text-[#C4C6CF] absolute start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={locationText}
                onChange={(e) => setLocationText(e.target.value)}
                aria-label="Location"
                placeholder="Country, province/state, city, or area"
                className="w-full ps-9 pe-9 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm focus:border-[#006C4E] focus:outline-none focus:ring-2 focus:ring-[#006C4E]/20"
              />
              <button
                type="button"
                onClick={handleUseLocation}
                aria-label="Use My Location"
                className="absolute end-2 p-1 rounded text-[#006C4E] dark:text-[#7BD8B1] hover:bg-[#EFF4FF] dark:hover:bg-[#1B2B3F]"
              >
                <LocateFixed className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full h-full py-2.5 px-4 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold hover:opacity-90"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Main Discovery Workspace */}
      <section className="max-w-7xl w-full mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-3 p-5 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#C4C6CF] dark:border-[#314257] pb-3">
              <h2 className="font-title text-sm font-semibold">Filters</h2>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-semibold text-[#006C4E] dark:text-[#7BD8B1] hover:underline"
              >
                Reset All
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Entity Type</span>
              <select
                value={entityType}
                onChange={(e) => {
                  setEntityType(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
              >
                <option value="all">All Published Records</option>
                <option value="professional">Professionals &amp; Skilled Workers</option>
                <option value="business">Businesses &amp; Shops</option>
                <option value="organization">Organizations &amp; Institutions</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Profession or Industry</span>
              <input
                type="text"
                value={professionFilter}
                onChange={(e) => {
                  setProfessionFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Any profession or industry"
                className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Country</span>
              <select
                value={countryFilter}
                onChange={(e) => {
                  setCountryFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
              >
                <option value="all">All Countries</option>
                {WORLD_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Province / State &amp; City</span>
              <input
                type="text"
                value={cityFilter}
                onChange={(e) => {
                  setCityFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Enter province, city, or district"
                className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Distance Radius</span>
              <select
                value={distanceKm}
                onChange={(e) => {
                  setDistanceKm(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
              >
                <option value="any">Any distance</option>
                <option value="10">Within 10 km</option>
                <option value="25">Within 25 km</option>
                <option value="50">Within 50 km</option>
                <option value="100">Within 100 km</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Service Type</span>
              <select
                value={deliveryFilter}
                onChange={(e) => {
                  setDeliveryFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
              >
                <option value="all">All Service Types</option>
                <option value="onsite">On-site / In-person</option>
                <option value="remote">Remote / Online</option>
                <option value="both">Both On-site &amp; Remote</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Availability</span>
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
              >
                <option value="all">Any availability</option>
                <option value="available">Available</option>
                <option value="by_appointment">By Appointment</option>
                <option value="busy">Limited / Busy</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Minimum Experience (Years)</span>
              <input
                type="number"
                min={0}
                max={70}
                value={minExperience}
                onChange={(e) => setMinExperience(e.target.value)}
                className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Verification Status</span>
              <select
                value={verifiedFilter}
                onChange={(e) => {
                  setVerifiedFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
              >
                <option value="all">All Statuses</option>
                <option value="verified">Verified Only</option>
                <option value="unverified">Unverified</option>
              </select>
            </label>
          </aside>

          {/* Results Column */}
          <div className="lg:col-span-9 flex flex-col gap-5">
            {/* Toolbar */}
            <div className="p-4 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-wrap items-center justify-between gap-4">
              <div className="text-sm font-semibold tabular-nums">
                {loading ? 'Querying database...' : `${filtered.length} published record${filtered.length === 1 ? '' : 's'}`}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-xs">
                  <span className="text-[#44474E] dark:text-[#C4C6CF] font-semibold">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-2.5 py-1.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs"
                  >
                    <option value="relevance">Relevance</option>
                    <option value="distance">Nearest Distance</option>
                    <option value="verified">Verified First</option>
                    <option value="rating">Highest Rated</option>
                    <option value="experience">Most Experienced</option>
                  </select>
                </label>

                <div
                  role="tablist"
                  aria-label="Result view mode"
                  className="inline-flex rounded-md border border-[#C4C6CF] dark:border-[#314257] overflow-hidden"
                >
                  {[
                    { id: 'grid', label: 'Grid', Icon: Grid2x2 },
                    { id: 'list', label: 'List', Icon: List },
                    { id: 'map', label: 'Map', Icon: MapIcon },
                  ].map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={viewMode === id}
                      onClick={() => setViewMode(id as 'grid' | 'list' | 'map')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold ${
                        viewMode === id
                          ? 'bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152]'
                          : 'bg-white dark:bg-[#102034] text-[#0B1C30] dark:text-[#D3E4FE] hover:bg-[#EFF4FF] dark:hover:bg-[#1B2B3F]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {viewMode === 'map' ? (
              <div className="p-8 rounded-xl bg-[#EFF4FF] dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col items-center justify-center text-center gap-4 min-h-[380px]">
                <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-white dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257] text-[#006C4E] dark:text-[#7BD8B1]">
                  <Compass className="w-7 h-7" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-xl font-bold text-[#0B1C30] dark:text-[#D3E4FE]">
                  {geoProfiles.length === 0
                    ? 'Interactive Map Discovery — No Coordinates Plotted'
                    : `${geoProfiles.length} Published Location${geoProfiles.length === 1 ? '' : 's'} Indexed`}
                </h2>
                <p className="text-sm text-[#44474E] dark:text-[#C4C6CF] max-w-md">
                  {hasMapsKey
                    ? 'Published records with approved coordinates or service areas appear here.'
                    : 'Google Maps API key (VITE_GOOGLE_MAPS_API_KEY) is not configured in this environment. Text-based location filtering and Haversine GPS distance sorting remain fully active.'}
                </p>
                {geoProfiles.length > 0 && (
                  <div className="w-full max-w-xl text-start flex flex-col gap-2 pt-2">
                    {geoProfiles.map(({ rec, dist }) => (
                      <button
                        key={rec.profileId}
                        type="button"
                        onClick={() => navigate({ view: 'profile', profileId: rec.profileId })}
                        className="p-3 rounded-md bg-white dark:bg-[#0B1C30] border border-[#C4C6CF] dark:border-[#314257] flex items-center justify-between hover:border-[#006C4E]"
                      >
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold">{rec.displayName}</span>
                          <span className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                            {[rec.locality, rec.city, rec.countryName].filter(Boolean).join(', ')}
                            {typeof rec.latitude === 'number' && typeof rec.longitude === 'number'
                              ? ` · ${rec.latitude.toFixed(3)}, ${rec.longitude.toFixed(3)}`
                              : ''}
                          </span>
                        </div>
                        {dist !== null && (
                          <span className="text-xs font-mono tabular-nums text-[#006C4E] dark:text-[#7BD8B1]">
                            {dist} km
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleUseLocation}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152] text-sm font-semibold"
                >
                  <LocateFixed className="w-4 h-4" aria-hidden="true" />
                  <span>Use Current Location</span>
                </button>
              </div>
            ) : loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-36 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] animate-pulse"
                  />
                ))}
              </div>
            ) : paged.length === 0 ? (
              <div className="p-12 rounded-xl bg-white dark:bg-[#102034] border border-dashed border-[#74777F] dark:border-[#8E9199] flex flex-col items-center text-center gap-4">
                <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#EFF4FF] dark:bg-[#1B2B3F] text-[#00142F] dark:text-[#B0C8F1]">
                  <Compass className="w-7 h-7" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-xl font-bold text-[#0B1C30] dark:text-[#D3E4FE]">
                  {t.searchEmptyTitle}
                </h2>
                <p className="text-sm text-[#44474E] dark:text-[#C4C6CF] max-w-md">
                  {t.searchEmptyBody}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2 rounded-md border border-[#C4C6CF] dark:border-[#314257] bg-[#EFF4FF] dark:bg-[#1B2B3F] text-sm font-semibold"
                  >
                    Clear Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(user ? { view: 'builder' } : { view: 'auth', authTab: 'signup' })}
                    className="px-4 py-2 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold"
                  >
                    Create Your Identity
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch'
                    : 'flex flex-col gap-3'
                }
              >
                {paged.map(({ rec, dist }) => (
                  <button
                    key={rec.profileId}
                    type="button"
                    onClick={() => navigate({ view: 'profile', profileId: rec.profileId })}
                    className="text-start p-5 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] hover:border-[#006C4E] dark:hover:border-[#7BD8B1] transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-title text-base font-semibold text-[#0B1C30] dark:text-[#D3E4FE] truncate">
                            {rec.displayName}
                          </h3>
                          <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                            {PROFILE_TYPE_LABELS[rec.profileType]?.[language] || rec.profileType}
                            {rec.professionNames?.length ? ` · ${rec.professionNames.join(', ')}` : ''}
                            {rec.jobTitle && !rec.professionNames?.length ? ` · ${rec.jobTitle}` : ''}
                          </p>
                        </div>
                        <VerificationBadge status={rec.verificationStatus} compact />
                      </div>
                      {rec.headline && (
                        <p className="text-xs text-[#0B1C30] dark:text-[#D3E4FE] line-clamp-2">
                          {rec.headline}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#C4C6CF]/50 dark:border-[#314257] text-xs text-[#44474E] dark:text-[#C4C6CF]">
                      <span>
                        {[rec.city, rec.countryName].filter(Boolean).join(', ') || 'Location not listed'}
                        {dist !== null ? ` · ${dist} km` : ''}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        {(rec.reviewCount || 0) > 0 ? (
                          <>
                            <Star className="w-3.5 h-3.5 text-[#9B4500]" aria-hidden="true" />
                            <span>
                              {(rec.averageRating || 0).toFixed(1)} ({rec.reviewCount})
                            </span>
                          </>
                        ) : (
                          <span>No reviews yet</span>
                        )}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Pagination */}
            <nav aria-label="Pagination" className="flex items-center justify-between pt-2">
              <span className="text-xs text-[#44474E] dark:text-[#C4C6CF] tabular-nums">
                {filtered.length === 0 ? 'Page 0 of 0' : `Page ${page} of ${totalPages}`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || filtered.length === 0}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-md border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages || filtered.length === 0}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-md border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </nav>
          </div>
        </div>
      </section>
    </div>
  );
}
