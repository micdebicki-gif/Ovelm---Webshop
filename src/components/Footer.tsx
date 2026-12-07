export function Footer() {
  return (
    <footer className="mt-auto border-t border-zinc-200/80 bg-[#F7F7F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
        <p className="font-medium text-zinc-700">
          Forma — Symulator sklepu internetowego
        </p>
        <p>
          Dane produktów wczytywane przez niezależny serwis katalogu, gotowy do integracji z bazą Supabase.
        </p>
      </div>
    </footer>
  );
}
