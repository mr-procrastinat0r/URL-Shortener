"use client";

import { useState, useEffect } from "react";

type UrlEntry = {
  id: string;
  longUrl: string;
  shortCode: string;
  clicks: number;
  createdAt: string;
};

type Props = {
  favourites: Set<string>;
  onToggleFavourite: (shortCode: string) => void;
};

export function FavouritesTab({ favourites, onToggleFavourite }: Props) {
  const [urls, setUrls] = useState<UrlEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const codes = Array.from(favourites);
    if (codes.length === 0) {
      setUrls([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/urls?shortCodes=${codes.join(",")}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled)
          setUrls(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setUrls([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [favourites.size, Array.from(favourites).join(",")]);

  if (favourites.size === 0) {
    return (
      <section className="glass-card p-6 sm:p-7">
        <h2 className="mb-2 text-lg font-semibold text-slate-900">
          Favourite links
        </h2>
        <p className="text-sm text-slate-500">
          Star links from the Shorten tab to see them here.
        </p>
      </section>
    );
  }

  const baseUrl =
    typeof window !== "undefined" ? window.location.origin : "";

  return (
    <section className="glass-card p-6 sm:p-7">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">
        Favourite links
      </h2>
      {loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : urls.length === 0 ? (
        <p className="text-sm text-slate-500">
          No data for favourited codes. They may have been created in another
          browser.
        </p>
      ) : (
        <ul className="space-y-3">
          {urls.map((u) => (
            <li
              key={u.id}
              className="flex items-center gap-2 rounded-xl border border-slate-100/80 bg-white/70 p-3 shadow-sm transition hover:border-accent/40 hover:bg-white"
            >
              <button
                type="button"
                onClick={() => onToggleFavourite(u.shortCode)}
                className="text-lg leading-none text-amber-400"
                title="Remove from favourites"
                aria-label="Remove from favourites"
              >
                ★
              </button>
              <div className="flex-1 min-w-0">
                <a
                  href={`${baseUrl}/${u.shortCode}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate text-sm font-medium text-accent"
                >
                  {baseUrl}/{u.shortCode}
                </a>
                <p className="truncate text-xs text-slate-500 sm:text-sm">
                  {u.longUrl}
                </p>
              </div>
              <span className="text-xs font-medium text-slate-400 sm:text-sm">
                {u.clicks} clicks
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
