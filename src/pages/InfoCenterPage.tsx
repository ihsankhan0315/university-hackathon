import { useEffect, useState, type FormEvent } from 'react';
import { submitSupportMessage } from '../lib/dataService';
import { useApp } from '../context/AppContext';

export function InfoCenterPage() {
  const { user, route, navigate, notify } = useApp();
  const [tab, setTab] = useState<'about' | 'help' | 'contact' | 'legal'>(route.infoTab || 'about');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (route.infoTab) setTab(route.infoTab);
  }, [route.infoTab]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Please sign in first to submit a support request.', 'info');
      navigate({ view: 'auth', authTab: 'login' });
      return;
    }
    setSending(true);
    try {
      await submitSupportMessage(user.uid, email, subject, message);
      setSubject('');
      setMessage('');
      notify('Your support message has been saved.', 'success');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 md:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <aside className="lg:col-span-3 p-4 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-1">
        {[
          { id: 'about', label: 'About Hunarmand' },
          { id: 'help', label: 'Help Center & FAQ' },
          { id: 'contact', label: 'Contact Support' },
          { id: 'legal', label: 'Privacy & Terms' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`text-start px-3 py-2 rounded-md text-sm font-semibold ${
              tab === item.id
                ? 'bg-[#97F5CC] dark:bg-[#017756] text-[#003827] dark:text-[#9DFBD1]'
                : 'text-[#44474E] dark:text-[#C4C6CF] hover:bg-[#EFF4FF] dark:hover:bg-[#1B2B3F]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </aside>

      <div className="lg:col-span-9 p-6 md:p-8 rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257]">
        {tab === 'about' && (
          <section className="flex flex-col gap-4 max-w-prose">
            <h1 className="font-headline text-3xl font-bold">About Hunarmand</h1>
            <p className="text-base leading-relaxed text-[#44474E] dark:text-[#C4C6CF]">
              Hunarmand is a universal professional identity and discovery ecosystem built for every occupation, trade, business, and institution worldwide—with strong initial focus on Pakistan and open global expansion.
            </p>
            <p className="text-sm leading-relaxed text-[#44474E] dark:text-[#C4C6CF]">
              Unlike static directories or closed job boards, Hunarmand begins with zero prepopulated personal or business records. Every profile is independently created, structured, and published by its owner.
            </p>
          </section>
        )}

        {tab === 'help' && (
          <section className="flex flex-col gap-5 max-w-prose">
            <h1 className="font-headline text-3xl font-bold">Help Center &amp; Frequently Asked Questions</h1>
            <div className="flex flex-col gap-3">
              {[
                [
                  'What if my profession is not listed?',
                  'You can enter any custom job title, define a new profession directly in the Profession Selector, and suggest new industries for platform-wide inclusion—no code changes required.',
                ],
                [
                  'How does verification work?',
                  'All new profiles start Unverified. You may optionally submit identity, qualification, license, business, or organization documents in the Verification Center for authorized administrator review.',
                ],
                [
                  'Can one account manage multiple profiles?',
                  'Yes. A single account can manage an individual profile, multiple professional identities, businesses, and organizations.',
                ],
                [
                  'Why do some searches return zero results?',
                  'Hunarmand never displays fabricated or demo listings. Results only include real, published, public records that match your query.',
                ],
              ].map(([q, a]) => (
                <div key={q} className="p-4 rounded-lg bg-[#EFF4FF] dark:bg-[#1B2B3F]">
                  <h2 className="font-title text-base font-semibold mb-1">{q}</h2>
                  <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">{a}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'contact' && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md">
            <h1 className="font-headline text-3xl font-bold">Contact Support</h1>
            <p className="text-sm text-[#44474E] dark:text-[#C4C6CF]">
              Send an inquiry to the Hunarmand platform team.
            </p>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="px-3.5 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="px-3.5 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your question or issue"
              className="px-3.5 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
            />
            <button
              type="submit"
              disabled={sending}
              className="self-start px-5 py-2.5 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold"
            >
              {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}

        {tab === 'legal' && (
          <section className="flex flex-col gap-4 max-w-prose">
            <h1 className="font-headline text-3xl font-bold">Privacy Policy &amp; Terms</h1>
            <p className="text-sm leading-relaxed text-[#44474E] dark:text-[#C4C6CF]">
              You retain full ownership of your published profile data, portfolio materials, and visibility settings. Profiles start unpublished and private contact details remain hidden unless you explicitly choose to publish them.
            </p>
            <p className="text-sm leading-relaxed text-[#44474E] dark:text-[#C4C6CF]">
              Verification documents are isolated for administrator review only and are never displayed publicly. You may export your account data or request account deletion from Settings at any time.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
