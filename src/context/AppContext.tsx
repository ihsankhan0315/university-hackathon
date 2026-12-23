import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, testConnection } from '../lib/firebase';
import { checkAdminDoc, ensureUserAccountDoc } from '../lib/dataService';
import { TRANSLATIONS, type Translations } from '../lib/i18n';
import type { Language, RouteState, ThemeMode, UserAccount } from '../types';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  user: User | null;
  account: UserAccount | null;
  authReady: boolean;
  isAdmin: boolean;
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: Translations;
  theme: ThemeMode;
  toggleTheme: () => void;
  route: RouteState;
  navigate: (next: RouteState) => void;
  logout: () => Promise<void>;
  notify: (text: string, tone?: ToastMessage['tone']) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('hunarmand_lang') : null;
    return saved === 'ur' ? 'ur' : 'en';
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('hunarmand_theme') : null;
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [route, setRoute] = useState<RouteState>({ view: 'landing' });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    testConnection();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('hunarmand_theme', theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('lang', language);
    root.setAttribute('dir', language === 'ur' ? 'rtl' : 'ltr');
    localStorage.setItem('hunarmand_lang', language);
  }, [language]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const acc = await ensureUserAccountDoc(
            nextUser.uid,
            nextUser.email || '',
            nextUser.displayName || '',
            language
          );
          setAccount(acc);
          const verifiedBootstrapped =
            nextUser.emailVerified && nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
          const docAdmin = await checkAdminDoc(nextUser.uid);
          setIsAdmin(verifiedBootstrapped || docAdmin);
        } catch (err) {
          console.error('Account initialization error:', err);
          setIsAdmin(false);
        }
      } else {
        setAccount(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const navigate = (next: RouteState) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const notify = (text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  };

  const logout = async () => {
    await signOut(auth);
    notify(language === 'ur' ? 'آپ سائن آؤٹ ہو چکے ہیں۔' : 'You have signed out.', 'info');
    navigate({ view: 'landing' });
  };

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      account,
      authReady,
      isAdmin,
      language,
      setLanguage: setLanguageState,
      toggleLanguage: () => setLanguageState((prev) => (prev === 'en' ? 'ur' : 'en')),
      t: TRANSLATIONS[language],
      theme,
      toggleTheme: () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light')),
      route,
      navigate,
      logout,
      notify,
    }),
    [user, account, authReady, isAdmin, language, theme, route]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 end-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-2"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto rounded-lg border px-4 py-3 text-sm font-medium shadow-md transition-all ${
                toast.tone === 'success'
                  ? 'bg-[#97F5CC] text-[#003827] border-[#006C4E]/30 dark:bg-[#017756] dark:text-[#9DFBD1]'
                  : toast.tone === 'error'
                  ? 'bg-[#FFDAD6] text-[#93000A] border-[#BA1A1A]/30 dark:bg-[#93000A] dark:text-[#FFDAD6]'
                  : 'bg-[#FFFFFF] text-[#0B1C30] border-[#C4C6CF] dark:bg-[#1B2B3F] dark:text-[#D3E4FE] dark:border-[#314257]'
              }`}
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
