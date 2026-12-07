interface FooterProps {
  onReplayIntro: () => void;
}

export function Footer({ onReplayIntro }: FooterProps) {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
        <p className="font-medium text-zinc-300">
          Forma Digital — Symulator sklepu z systemami cyfrowymi
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <span>Katalog przygotowany do integracji z Supabase</span>
          <button
            type="button"
            onClick={onReplayIntro}
            className="text-violet-300 hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap"
          >
            Odtwórz animację powitalną
          </button>
        </div>
      </div>
    </footer>
  );
}
