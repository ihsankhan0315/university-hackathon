import { useEffect, useState } from 'react';
import { Globe, Layers, Plus, Sparkles } from 'lucide-react';
import {
  createDynamicIndustry,
  createDynamicProfession,
  createLocationNode,
  fetchIndustries,
  fetchLocations,
  fetchProfessions,
} from '../lib/dataService';
import { WORLD_COUNTRIES } from '../lib/referenceData';
import { useApp } from '../context/AppContext';
import type { LocationNodeDoc, ProfessionDoc, TaxonomyDoc } from '../types';

export function ExplorerPage() {
  const { user, route, navigate, notify } = useApp();
  const [tab, setTab] = useState<'professions' | 'industries' | 'locations'>(
    route.explorerTab || 'professions'
  );
  const [professions, setProfessions] = useState<ProfessionDoc[]>([]);
  const [industries, setIndustries] = useState<TaxonomyDoc[]>([]);
  const [locations, setLocations] = useState<LocationNodeDoc[]>([]);
  const [loading, setLoading] = useState(true);

  const [newProfName, setNewProfName] = useState('');
  const [newProfInd, setNewProfInd] = useState('');
  const [newProfDesc, setNewProfDesc] = useState('');

  const [newIndName, setNewIndName] = useState('');
  const [newIndDesc, setNewIndDesc] = useState('');

  const [locCountry, setLocCountry] = useState('PK');
  const [locProvince, setLocProvince] = useState('');
  const [locDistrict, setLocDistrict] = useState('');
  const [locCity, setLocCity] = useState('');
  const [locLocality, setLocLocality] = useState('');

  useEffect(() => {
    if (route.explorerTab) setTab(route.explorerTab);
  }, [route.explorerTab]);

  const reload = async () => {
    setLoading(true);
    try {
      const [p, i, l] = await Promise.all([fetchProfessions(), fetchIndustries(), fetchLocations()]);
      setProfessions(p);
      setIndustries(i);
      setLocations(l);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, []);

  const requireAuth = () => {
    if (!user) {
      notify('Please sign in to contribute to the global taxonomy.', 'info');
      navigate({ view: 'auth', authTab: 'signup' });
      return false;
    }
    return true;
  };

  const handleAddProfession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth() || !newProfName.trim()) return;
    await createDynamicProfession(user!.uid, {
      name: newProfName,
      industryName: newProfInd,
      description: newProfDesc,
    });
    setNewProfName('');
    setNewProfInd('');
    setNewProfDesc('');
    notify('Profession submitted to the dynamic database.', 'success');
    reload();
  };

  const handleAddIndustry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth() || !newIndName.trim()) return;
    await createDynamicIndustry(user!.uid, newIndName, newIndDesc);
    setNewIndName('');
    setNewIndDesc('');
    notify('Industry classification saved.', 'success');
    reload();
  };

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth() || !locCity.trim()) return;
    const country = WORLD_COUNTRIES.find((c) => c.code === locCountry);
    await createLocationNode(user!.uid, {
      countryCode: locCountry,
      countryName: country?.name || locCountry,
      provinceOrState: locProvince,
      district: locDistrict,
      city: locCity,
      locality: locLocality,
    });
    setLocProvince('');
    setLocDistrict('');
    setLocCity('');
    setLocLocality('');
    notify('Location node submitted for platform use.', 'success');
    reload();
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 md:px-8 py-10 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold">
            Dynamic Taxonomy &amp; Location Explorer
          </h1>
          <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">
            Database-driven professions, industries, and global locations—expandable without code changes.
          </p>
        </div>

        <div className="inline-flex rounded-md border border-[#C4C6CF] dark:border-[#314257] overflow-hidden self-start">
          {[
            { id: 'professions', label: 'Professions', Icon: Sparkles },
            { id: 'industries', label: 'Industries', Icon: Layers },
            { id: 'locations', label: 'Locations', Icon: Globe },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as typeof tab)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold whitespace-nowrap ${
                tab === id
                  ? 'bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152]'
                  : 'bg-white dark:bg-[#102034] text-[#0B1C30] dark:text-[#D3E4FE]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {tab === 'professions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddProfession}
            className="lg:col-span-4 p-5 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-3"
          >
            <h2 className="font-title text-base font-semibold">Add a New Profession</h2>
            <input
              type="text"
              required
              value={newProfName}
              onChange={(e) => setNewProfName(e.target.value)}
              placeholder="Profession name (e.g., Solar Inverter Technician)"
              className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
            <input
              type="text"
              value={newProfInd}
              onChange={(e) => setNewProfInd(e.target.value)}
              placeholder="Industry (optional)"
              className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
            <textarea
              rows={3}
              value={newProfDesc}
              onChange={(e) => setNewProfDesc(e.target.value)}
              placeholder="Description (optional)"
              className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Submit Profession</span>
            </button>
          </form>

          <div className="lg:col-span-8 p-5 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
            <h2 className="font-title text-base font-semibold mb-4 tabular-nums">
              Database Professions ({professions.length})
            </h2>
            {loading ? (
              <p className="text-sm text-[#44474E]">Loading...</p>
            ) : professions.length === 0 ? (
              <p className="text-sm text-[#44474E] dark:text-[#C4C6CF] py-8 text-center">
                No professions have been submitted yet. Add any occupation using the form to start expanding the catalog.
              </p>
            ) : (
              <div className="divide-y divide-[#C4C6CF]/60 dark:divide-[#314257]">
                {professions.map((p) => (
                  <div key={p.professionId} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <button
                        type="button"
                        onClick={() => navigate({ view: 'search', searchQuery: p.name })}
                        className="font-semibold text-sm text-[#0B1C30] dark:text-[#D3E4FE] hover:text-[#006C4E] hover:underline"
                      >
                        {p.name}
                      </button>
                      <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                        {p.industryName || 'Unassigned industry'} · {p.moderationStatus}
                      </p>
                      {p.description && (
                        <p className="text-xs text-[#44474E] dark:text-[#C4C6CF] mt-1">{p.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'industries' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddIndustry}
            className="lg:col-span-4 p-5 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-3"
          >
            <h2 className="font-title text-base font-semibold">Suggest an Industry</h2>
            <input
              type="text"
              required
              value={newIndName}
              onChange={(e) => setNewIndName(e.target.value)}
              placeholder="Industry name"
              className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
            <textarea
              rows={3}
              value={newIndDesc}
              onChange={(e) => setNewIndDesc(e.target.value)}
              placeholder="Short description (optional)"
              className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Save Industry</span>
            </button>
          </form>

          <div className="lg:col-span-8 p-5 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
            <h2 className="font-title text-base font-semibold mb-4 tabular-nums">
              Database Industries ({industries.length})
            </h2>
            {industries.length === 0 ? (
              <p className="text-sm text-[#44474E] dark:text-[#C4C6CF] py-8 text-center">
                No industries recorded yet. Users and admins can dynamically add industries anytime.
              </p>
            ) : (
              <div className="divide-y divide-[#C4C6CF]/60 dark:divide-[#314257]">
                {industries.map((ind) => (
                  <div key={ind.id} className="py-3">
                    <div className="font-semibold text-sm">{ind.name}</div>
                    <div className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                      Status: {ind.status}
                      {ind.description ? ` · ${ind.description}` : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'locations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddLocation}
            className="lg:col-span-4 p-5 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-3"
          >
            <h2 className="font-title text-base font-semibold">Add a City or Locality</h2>
            <select
              value={locCountry}
              onChange={(e) => setLocCountry(e.target.value)}
              className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            >
              {WORLD_COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
            <input
              type="text"
              value={locProvince}
              onChange={(e) => setLocProvince(e.target.value)}
              placeholder="Region / Province / State"
              className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
            <input
              type="text"
              value={locDistrict}
              onChange={(e) => setLocDistrict(e.target.value)}
              placeholder="District (optional)"
              className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
            <input
              type="text"
              required
              value={locCity}
              onChange={(e) => setLocCity(e.target.value)}
              placeholder="City *"
              className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
            <input
              type="text"
              value={locLocality}
              onChange={(e) => setLocLocality(e.target.value)}
              placeholder="Locality / Area / Neighborhood"
              className="px-3 py-2 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Location</span>
            </button>
          </form>

          <div className="lg:col-span-8 p-5 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
            <h2 className="font-title text-base font-semibold mb-4 tabular-nums">
              Global Location Registry ({locations.length})
            </h2>
            {locations.length === 0 ? (
              <p className="text-sm text-[#44474E] dark:text-[#C4C6CF] py-8 text-center">
                No custom localities submitted yet. Add any country, region, city, or locality worldwide.
              </p>
            ) : (
              <div className="divide-y divide-[#C4C6CF]/60 dark:divide-[#314257]">
                {locations.map((loc) => (
                  <div key={loc.locationId} className="py-3 flex items-center justify-between">
                    <div>
                      <button
                        type="button"
                        onClick={() => navigate({ view: 'search', searchLocation: loc.city })}
                        className="font-semibold text-sm hover:text-[#006C4E] hover:underline"
                      >
                        {[loc.locality, loc.city, loc.provinceOrState, loc.countryName]
                          .filter(Boolean)
                          .join(', ')}
                      </button>
                      <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                        {loc.countryCode} · Status: {loc.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
