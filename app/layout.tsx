import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shorten — URL Shortener",
  description: "Shorten links with smart NLP-based short codes. Analytics & favourites included.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-slate-50">
        <div className="flex min-h-screen flex-col">
          <header className="border-b border-white/10 bg-slate-900/60 backdrop-blur">
            <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-tr from-accent to-accent-light shadow-lg">
                  <span className="text-sm font-semibold text-white">Sh</span>
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-semibold tracking-tight">
                      Shorten
                    </span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-medium text-slate-200">
                      URL studio
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Clean short links, rich analytics, saved favourites.
                  </p>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1">
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="pointer-events-none absolute -left-16 top-[-8rem] h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
              <div className="pointer-events-none absolute bottom-[-8rem] right-[-4rem] h-72 w-72 rounded-full bg-accent-light/10 blur-3xl" />
            </div>
            <div className="relative z-10 mx-auto w-full max-w-4xl px-4 py-8 sm:py-10">
              {children}
            </div>
          </main>

          <footer className="border-t border-white/5 bg-slate-950/80 py-4 text-center text-xs text-slate-500">
            Short links · Analytics · Favourites
          </footer>
        </div>
      </body>
    </html>
  );
}
