import { Globe, Moon, Network, Sun, LayoutDashboard, ShieldCheck, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Header() {
  const { user, isAdmin, language, toggleLanguage, theme, toggleTheme, t, route, navigate, logout } = useApp();

  const linkClass = (active: boolean) =>
    `text-sm font-semibold whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
      active
        ? 'text-[#006C4E] dark:text-[#7BD8B1] border-[#006C4E] dark:border-[#7BD8B1]'
        : 'text-[#44474E] dark:text-[#C4C6CF] border-transparent hover:text-[#0B1C30] dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-[#000F21] border-b border-[#C4C6CF] dark:border-[#314257]">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Brand Zone */}
        <button
          type="button"
          onClick={() => navigate({ view: 'landing' })}
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006C4E] rounded"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152] shrink-0">
            <Network className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="font-headline text-base font-extrabold tracking-tight text-[#0B1C30] dark:text-[#D3E4FE]">
            {t.brand}
          </span>
        </button>

        {/* Primary Nav Links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          <button
            type="button"
            onClick={() => navigate({ view: 'search' })}
            className={linkClass(route.view === 'search')}
          >
            {t.navExplore}
          </button>
          <button
            type="button"
            onClick={() => navigate({ view: 'explorer', explorerTab: 'professions' })}
            className={linkClass(route.view === 'explorer')}
          >
            {t.navProfessions}
          </button>
          <button
            type="button"
            onClick={() =>
              navigate(user ? { view: 'builder' } : { view: 'auth', authTab: 'signup' })
            }
            className={linkClass(route.view === 'builder')}
          >
            {t.navCreateIdentity}
          </button>
          <button
            type="button"
            onClick={() => navigate({ view: 'info', infoTab: 'help' })}
            className={linkClass(route.view === 'info')}
          >
            {t.navHelpCenter}
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate({ view: 'admin' })}
              className={linkClass(route.view === 'admin')}
            >
              {t.navAdmin}
            </button>
          )}
        </nav>

        {/* Controls & Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Switch language and direction"
            className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md bg-[#EFF4FF] dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold text-[#0B1C30] dark:text-[#D3E4FE] hover:bg-[#E5EEFF] dark:hover:bg-[#1B2B3F] whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{language === 'en' ? 'اردو' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark or light theme"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] text-[#0B1C30] dark:text-[#D3E4FE] hover:bg-[#EFF4FF] dark:hover:bg-[#1B2B3F] shrink-0"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Sun className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {user ? (
            <>
              <button
                type="button"
                onClick={() => navigate({ view: 'dashboard' })}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152] text-xs sm:text-sm font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">{t.navDashboard}</span>
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate({ view: 'admin' })}
                  title="Admin Console"
                  className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#C4C6CF] dark:border-[#314257] text-[#006C4E] dark:text-[#7BD8B1]"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={logout}
                aria-label={t.signOut}
                title={t.signOut}
                className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#C4C6CF] dark:border-[#314257] text-[#44474E] dark:text-[#C4C6CF] hover:text-[#BA1A1A] hover:border-[#BA1A1A]"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate({ view: 'auth', authTab: 'login' })}
                className="hidden sm:inline-flex items-center justify-center h-9 px-3.5 rounded-md border border-[#C4C6CF] dark:border-[#314257] bg-white dark:bg-[#102034] text-sm font-semibold text-[#0B1C30] dark:text-[#D3E4FE] hover:bg-[#EFF4FF] dark:hover:bg-[#1B2B3F] whitespace-nowrap shrink-0"
              >
                {t.signIn}
              </button>
              <button
                type="button"
                onClick={() => navigate({ view: 'auth', authTab: 'signup' })}
                className="inline-flex items-center justify-center h-9 px-3 sm:px-4 rounded-md bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152] text-xs sm:text-sm font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <span className="sm:hidden">{t.joinShort}</span>
                <span className="hidden sm:inline">{t.createAccount}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const { t, navigate } = useApp();
  return (
    <footer className="bg-white dark:bg-[#000F21] border-t border-[#C4C6CF] dark:border-[#314257] pb-20 lg:pb-0">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-headline text-base font-bold text-[#0B1C30] dark:text-[#D3E4FE]">
            {t.brand}
          </span>
          <span className="text-xs text-[#44474E] dark:text-[#C4C6CF]">{t.tagline}</span>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#44474E] dark:text-[#C4C6CF]">
          <button type="button" onClick={() => navigate({ view: 'info', infoTab: 'about' })} className="hover:text-[#0B1C30] dark:hover:text-white whitespace-nowrap">
            {t.footerAbout}
          </button>
          <button type="button" onClick={() => navigate({ view: 'info', infoTab: 'contact' })} className="hover:text-[#0B1C30] dark:hover:text-white whitespace-nowrap">
            {t.footerContact}
          </button>
          <button type="button" onClick={() => navigate({ view: 'info', infoTab: 'help' })} className="hover:text-[#0B1C30] dark:hover:text-white whitespace-nowrap">
            {t.footerHelp}
          </button>
          <button type="button" onClick={() => navigate({ view: 'explorer', explorerTab: 'professions' })} className="hover:text-[#0B1C30] dark:hover:text-white whitespace-nowrap">
            {t.navProfessions}
          </button>
          <button type="button" onClick={() => navigate({ view: 'profile', templatePreviewType: 'professional' })} className="hover:text-[#0B1C30] dark:hover:text-white whitespace-nowrap">
            Profile Templates
          </button>
          <button type="button" onClick={() => navigate({ view: 'info', infoTab: 'legal' })} className="hover:text-[#0B1C30] dark:hover:text-white whitespace-nowrap">
            {t.footerPrivacy} &amp; {t.footerTerms}
          </button>
        </nav>
      </div>
    </footer>
  );
}

export function MobileBottomNav() {
  const { user, route, navigate } = useApp();
  const itemCls = (active: boolean) =>
    `flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
      active
        ? 'text-[#006C4E] dark:text-[#7BD8B1]'
        : 'text-[#44474E] dark:text-[#C4C6CF]'
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white dark:bg-[#000F21] border-t border-[#C4C6CF] dark:border-[#314257] grid grid-cols-4"
    >
      <button type="button" onClick={() => navigate({ view: 'landing' })} className={itemCls(route.view === 'landing')}>
        <Network className="w-5 h-5" aria-hidden="true" />
        <span>Explore</span>
      </button>
      <button type="button" onClick={() => navigate({ view: 'search' })} className={itemCls(route.view === 'search')}>
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span>Search</span>
      </button>
      <button
        type="button"
        onClick={() => navigate(user ? { view: 'builder' } : { view: 'auth', authTab: 'signup' })}
        className={itemCls(route.view === 'builder')}
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M12 8v8M8 12h8" />
        </svg>
        <span>Build</span>
      </button>
      <button
        type="button"
        onClick={() => navigate(user ? { view: 'dashboard' } : { view: 'auth', authTab: 'login' })}
        className={itemCls(route.view === 'dashboard')}
      >
        <LayoutDashboard className="w-5 h-5" aria-hidden="true" />
        <span>{user ? 'Dashboard' : 'Account'}</span>
      </button>
    </nav>
  );
}
