import { X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { signIn, signUp } from '../services/authService';

interface AuthModalProps {
  onClose: () => void;
}

type Mode = 'login' | 'register';

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-[#050505] border border-white/15 rounded-lg text-white focus:outline-none focus:border-violet-500';

export function AuthModal({ onClose }: AuthModalProps) {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setError(null);
    setInfo(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setInfo(null);
    setIsBusy(true);
    try {
      if (mode === 'login') {
        await signIn(email.trim(), password);
        onClose();
      } else if (await signUp(email.trim(), password)) {
        setInfo('Konto utworzone. Kliknij link potwierdzający w e-mailu, a potem się zaloguj.');
        setMode('login');
      } else {
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się wykonać operacji.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-title"
    >
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-sm bg-[#0B0B10] border border-white/10 rounded-2xl p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between gap-4">
          <h2 id="auth-title" className="text-lg font-semibold text-white">
            {mode === 'login' ? 'Logowanie' : 'Rejestracja'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij"
            className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs text-zinc-400">
          Sklep to symulacja. Użyj testowego hasła, którego nie używasz nigdzie indziej.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-zinc-300 mb-1">
              Adres e-mail
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-zinc-300 mb-1">
              Hasło (min. 6 znaków)
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className={INPUT_CLASS}
            />
          </div>

          {error && (
            <p className="text-xs text-red-400 font-medium" role="alert">
              {error}
            </p>
          )}
          {info && <p className="text-xs text-emerald-400 font-medium">{info}</p>}

          <button
            type="submit"
            disabled={isBusy}
            className="w-full py-2.5 text-sm font-medium text-white bg-[#3A0CA3] hover:bg-[#4C1D95] disabled:opacity-60 rounded-lg transition-colors"
          >
            {isBusy ? 'Chwila…' : mode === 'login' ? 'Zaloguj się' : 'Załóż konto'}
          </button>
        </form>

        <button
          type="button"
          onClick={switchMode}
          className="text-xs text-violet-300 hover:text-white underline underline-offset-4"
        >
          {mode === 'login' ? 'Nie masz konta? Zarejestruj się' : 'Masz już konto? Zaloguj się'}
        </button>
      </div>
    </div>
  );
}
