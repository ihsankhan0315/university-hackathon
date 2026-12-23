import { useEffect, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { createDynamicProfession, fetchProfessions } from '../lib/dataService';
import { useApp } from '../context/AppContext';
import type { ProfessionDoc } from '../types';

interface Props {
  selectedNames: string[];
  selectedIds?: string[];
  onChange: (names: string[], ids: string[]) => void;
  allowCreate?: boolean;
  onRequireAuth?: () => void;
}

export function DynamicProfessionSelector({
  selectedNames,
  selectedIds = [],
  onChange,
  allowCreate = true,
  onRequireAuth,
}: Props) {
  const { user, notify } = useApp();
  const [query, setQuery] = useState('');
  const [catalog, setCatalog] = useState<ProfessionDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIndustry, setNewIndustry] = useState('');
  const [newSpec, setNewSpec] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchProfessions(150)
      .then((docs) => {
        if (active) setCatalog(docs);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = catalog.filter((p) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.industryName || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q)
    );
  });

  const exactMatch = filtered.some((p) => p.normalizedName === query.trim().toLowerCase());

  const handleAdd = (doc: ProfessionDoc) => {
    if (selectedNames.includes(doc.name)) return;
    onChange([...selectedNames, doc.name], [...selectedIds, doc.professionId]);
    setQuery('');
  };

  const handleRemove = (name: string) => {
    const idx = selectedNames.indexOf(name);
    const nextNames = selectedNames.filter((n) => n !== name);
    const nextIds = selectedIds.filter((_, i) => i !== idx);
    onChange(nextNames, nextIds);
  };

  const handleCreate = async () => {
    const targetName = (newName || query).trim();
    if (!targetName) return;
    if (!user) {
      if (onRequireAuth) onRequireAuth();
      else notify('Please sign in to save a new profession to the global directory.', 'info');
      return;
    }
    setSaving(true);
    try {
      const specs = newSpec
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const created = await createDynamicProfession(user.uid, {
        name: targetName,
        industryName: newIndustry.trim(),
        description: newDesc.trim(),
        specializations: specs,
      });
      setCatalog((prev) =>
        prev.some((p) => p.professionId === created.professionId) ? prev : [created, ...prev]
      );
      handleAdd(created);
      setNewName('');
      setNewIndustry('');
      setNewSpec('');
      setNewDesc('');
      setShowCreateForm(false);
      notify(`"${created.name}" added and attached to your profile immediately.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save profession.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {selectedNames.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {selectedNames.map((name) => (
            <span
              key={name}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EFF4FF] dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold text-[#0B1C30] dark:text-[#D3E4FE]"
            >
              <span>{name}</span>
              <button
                type="button"
                onClick={() => handleRemove(name)}
                aria-label={`Remove ${name}`}
                className="text-[#44474E] dark:text-[#C4C6CF] hover:text-[#BA1A1A]"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="relative flex items-center">
        <Search
          className="w-4 h-4 text-[#44474E] dark:text-[#C4C6CF] absolute start-3 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type any profession, trade, or occupation..."
          className="w-full ps-9 pe-3 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm text-[#0B1C30] dark:text-[#D3E4FE] placeholder:text-[#44474E] dark:placeholder:text-[#8E9199] focus:border-[#006C4E] focus:outline-none focus:ring-2 focus:ring-[#006C4E]/20"
        />
      </div>

      {loading ? (
        <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">Loading database classifications...</p>
      ) : filtered.length > 0 ? (
        <div className="flex flex-col divide-y divide-[#C4C6CF]/60 dark:divide-[#314257] rounded-md border border-[#C4C6CF] dark:border-[#314257] bg-white dark:bg-[#0B1C30] max-h-48 overflow-y-auto">
          {filtered.slice(0, 12).map((prof) => {
            const picked = selectedNames.includes(prof.name);
            return (
              <button
                key={prof.professionId}
                type="button"
                onClick={() => handleAdd(prof)}
                disabled={picked}
                className="flex items-center justify-between gap-2 px-3 py-2 text-start text-sm hover:bg-[#EFF4FF] dark:hover:bg-[#1B2B3F] disabled:opacity-50"
              >
                <div className="flex flex-col min-w-0">
                  <span className="font-semibold text-[#0B1C30] dark:text-[#D3E4FE] truncate">
                    {prof.name}
                  </span>
                  <span className="text-xs text-[#44474E] dark:text-[#C4C6CF] truncate">
                    {prof.industryName || 'General'} · {prof.moderationStatus}
                  </span>
                </div>
                <span className="text-xs font-semibold text-[#006C4E] dark:text-[#7BD8B1] shrink-0">
                  {picked ? 'Added' : 'Select'}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
          {query.trim()
            ? `No existing profession matches "${query.trim()}". You can define it below.`
            : 'No professions have been submitted to the database yet. Be the first to add yours.'}
        </p>
      )}

      {allowCreate && !showCreateForm && (
        <div className="p-3 rounded-md bg-[#EFF4FF] dark:bg-[#1B2B3F] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
            {query.trim() && !exactMatch
              ? `Add "${query.trim()}" as a new profession`
              : "Can't find your exact occupation?"}
          </span>
          <button
            type="button"
            onClick={() => {
              setNewName(query.trim());
              setShowCreateForm(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-xs font-semibold hover:opacity-90 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add a New Profession</span>
          </button>
        </div>
      )}

      {allowCreate && showCreateForm && (
        <div className="p-4 rounded-md border border-[#C4C6CF] dark:border-[#314257] bg-[#EFF4FF] dark:bg-[#102034] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#0B1C30] dark:text-[#D3E4FE]">
              Define New Profession (available immediately on your profile)
            </span>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="text-xs text-[#44474E] dark:text-[#C4C6CF] hover:underline"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Profession or occupation name *"
              className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
            <input
              type="text"
              value={newIndustry}
              onChange={(e) => setNewIndustry(e.target.value)}
              placeholder="Industry (optional)"
              className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
          </div>
          <input
            type="text"
            value={newSpec}
            onChange={(e) => setNewSpec(e.target.value)}
            placeholder="Specializations (comma-separated, optional)"
            className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
          />
          <textarea
            rows={2}
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Short description of this profession (optional)"
            className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
          />
          <button
            type="button"
            disabled={saving || !newName.trim()}
            onClick={handleCreate}
            className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-xs font-semibold disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save & Attach Profession'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
