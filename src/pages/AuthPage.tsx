import { useEffect, useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import { ShieldCheck } from 'lucide-react';
import { auth } from '../lib/firebase';
import { updateUserAccountDoc } from '../lib/dataService';
import { WORLD_COUNTRIES } from '../lib/referenceData';
import { useApp } from '../context/AppContext';

export function AuthPage() {
  const { user, route, navigate, notify } = useApp();
  const [tab, setTab] = useState<'signup' | 'login' | 'verify'>(route.authTab || 'signup');
  const [email, setEmail] = useState('');
  const [phoneCode, setPhoneCode] = useState('+92');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (route.authTab) setTab(route.authTab);
  }, [route.authTab]);

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setStatusMessage(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      notify('Signed in with Google successfully.', 'success');
      navigate(
        route.builderPresetType
          ? { view: 'builder', builderPresetType: route.builderPresetType }
          : { view: 'dashboard' }
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      setStatusMessage(msg);
      notify(msg, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSignUp = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMessage(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (phone.trim()) {
        await updateUserAccountDoc(cred.user.uid, { phone: `${phoneCode} ${phone.trim()}` });
      }
      await sendEmailVerification(cred.user).catch(() => {});
      notify('Empty account created. Verify your email or start building your profile.', 'success');
      navigate(
        route.builderPresetType
          ? { view: 'builder', builderPresetType: route.builderPresetType }
          : { view: 'builder' }
      );
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Registration failed.';
      const helpful = raw.includes('operation-not-allowed')
        ? 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method). You can use Continue with Google immediately.'
        : raw;
      setStatusMessage(helpful);
      notify(helpful, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMessage(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      notify('Signed in successfully.', 'success');
      navigate({ view: 'dashboard' });
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Sign-in failed.';
      const helpful = raw.includes('operation-not-allowed')
        ? 'Email/Password sign-in is not enabled in Firebase Console yet. Use Continue with Google instead.'
        : raw;
      setStatusMessage(helpful);
      notify(helpful, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async () => {
    if (!resetEmail.trim()) {
      setStatusMessage('Enter your registered email address first.');
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail.trim());
      setStatusMessage('Password reset email sent. Check your inbox.');
      notify('Password reset link sent.', 'success');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to send reset email.');
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) {
      setStatusMessage('Sign in first to request an email verification link.');
      return;
    }
    setBusy(true);
    try {
      await sendEmailVerification(user);
      setStatusMessage('Verification link sent to your email address.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to send verification link.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#102034] border border-[#C4C6CF] dark:border-[#314257] shadow-sm p-6 sm:p-8 flex flex-col gap-6">
        {/* Mode Tabs */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-3 gap-1 p-1 rounded-md bg-[#EFF4FF] dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257]"
        >
          {[
            { id: 'signup', label: 'Create Account' },
            { id: 'login', label: 'Sign In' },
            { id: 'verify', label: 'Verify / Reset' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => {
                setTab(item.id as typeof tab);
                setStatusMessage(null);
              }}
              className={`py-2 px-1 rounded text-xs font-semibold whitespace-nowrap ${
                tab === item.id
                  ? 'bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152]'
                  : 'text-[#44474E] dark:text-[#C4C6CF]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Instant Google Sign-In */}
        <button
          type="button"
          disabled={busy}
          onClick={handleGoogleSignIn}
          className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-md border border-[#C4C6CF] dark:border-[#314257] bg-[#F8F9FF] dark:bg-[#031427] text-sm font-semibold text-[#0B1C30] dark:text-[#D3E4FE] hover:bg-[#EFF4FF] dark:hover:bg-[#1B2B3F]"
        >
          <ShieldCheck className="w-4 h-4 text-[#006C4E] dark:text-[#7BD8B1]" aria-hidden="true" />
          <span>Continue with Google</span>
        </button>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-[#C4C6CF] dark:border-[#314257] w-full" />
          <span className="bg-white dark:bg-[#102034] px-3 text-[11px] font-medium text-[#44474E] dark:text-[#C4C6CF] absolute">
            OR
          </span>
        </div>

        {statusMessage && (
          <div className="p-3 rounded-md bg-[#FFDBCA] dark:bg-[#763300] text-[#331200] dark:text-[#FFDBCA] text-xs leading-relaxed">
            {statusMessage}
          </div>
        )}

        {tab === 'signup' && (
          <form onSubmit={handleSignUp} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-xl font-bold">Create Your Empty Account</h1>
              <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                Start with a clean slate. Zero prepopulated details—you control every field.
              </p>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Email Address</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="px-3.5 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm focus:border-[#006C4E] focus:outline-none focus:ring-2 focus:ring-[#006C4E]/20"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">International Phone Number (Optional)</span>
              <div className="flex gap-2">
                <select
                  aria-label="Country code"
                  value={phoneCode}
                  onChange={(e) => setPhoneCode(e.target.value)}
                  className="w-28 px-2 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-xs font-mono"
                >
                  {WORLD_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.dial}>
                      {c.code} {c.dial}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone number"
                  className="flex-1 min-w-0 px-3 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
                />
              </div>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Password</span>
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="px-3.5 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm focus:border-[#006C4E] focus:outline-none focus:ring-2 focus:ring-[#006C4E]/20"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="mt-1 w-full py-2.5 px-4 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {busy ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        {tab === 'login' && (
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-xl font-bold">Sign In to Hunarmand</h1>
              <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                Access your personal, professional, business, or organization workspace.
              </p>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                className="px-3.5 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Password</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="px-3.5 py-2.5 rounded-md bg-[#F8F9FF] dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="mt-1 w-full py-2.5 px-4 rounded-md bg-[#00142F] dark:bg-[#B0C8F1] text-white dark:text-[#183152] text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {busy ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        )}

        {tab === 'verify' && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-xl font-bold">Verification &amp; Account Recovery</h1>
              <p className="text-xs text-[#44474E] dark:text-[#C4C6CF]">
                Send an email verification link or reset your account password.
              </p>
            </div>
            <div className="p-4 rounded-md bg-[#EFF4FF] dark:bg-[#1B2B3F] border border-[#C4C6CF] dark:border-[#314257] flex flex-col gap-3">
              <span className="text-xs font-semibold">Password Reset Link</span>
              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="Enter your registered email"
                className="px-3 py-2 rounded-md bg-white dark:bg-[#031427] border border-[#C4C6CF] dark:border-[#314257] text-sm"
              />
              <button
                type="button"
                disabled={busy}
                onClick={handleResetPassword}
                className="py-2 px-4 rounded-md bg-[#006C4E] dark:bg-[#7BD8B1] text-white dark:text-[#003827] text-xs font-semibold"
              >
                Send Password Reset Link
              </button>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleResendVerification}
              className="w-full py-2.5 px-4 rounded-md border border-[#C4C6CF] dark:border-[#314257] text-xs font-semibold hover:bg-[#EFF4FF] dark:hover:bg-[#1B2B3F]"
            >
              Resend Email Verification Link
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
