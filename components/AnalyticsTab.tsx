"use client";

import { useState, useEffect } from "react";
type AnalyticsData = {
  shortCode: string;
  longUrl: string;
  totalClicks: number;
  createdAt: string;
  byDay: { date: string; count: number }[];
  byReferrer: { referrer: string; count: number }[];
  recentClicks: { clickedAt: string; referrer: string | null }[];
};

type Props = { shortCodes: string[] };

export function AnalyticsTab({ shortCodes }: Props) {
  const [selected, setSelected] = useState<string | null>(
    shortCodes[0] ?? null
  );
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selected) {
      setData(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/analytics/${encodeURIComponent(selected)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch(() => {
        if (!cancelled) setData(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selected]);

  if (shortCodes.length === 0) {
    return (
      <section className="glass-card p-6 sm:p-7">
        <h2 className="mb-2 text-lg font-semibold text-slate-900">Analytics</h2>
        <p className="text-sm text-slate-500">
          Shorten a link first, then view its analytics here.
        </p>
      </section>
    );
  }

  return (
    <section className="glass-card p-6 sm:p-7">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">Analytics</h2>
      <div className="mb-4">
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Select short link
        </label>
        <select
          value={selected ?? ""}
          onChange={(e) => setSelected(e.target.value || null)}
          className="w-full max-w-xs rounded-xl border border-slate-200 bg-white/80 px-4 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25"
        >
          {shortCodes.map((code) => (
            <option key={code} value={code}>
              /{code}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="text-sm text-slate-500">Loading…</p>}
      {!loading && data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-white/70 p-4 shadow-sm">
              <p className="text-sm text-slate-500">Total clicks</p>
              <p className="text-2xl font-semibold text-slate-900">
                {data.totalClicks}
              </p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white/70 p-4 shadow-sm">
              <p className="text-sm text-slate-500">Created</p>
              <p className="text-slate-900">
                {new Date(data.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-medium text-slate-700">
              Clicks by day
            </h3>
            {data.byDay.length === 0 ? (
              <p className="text-sm text-slate-500">No daily data yet.</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {data.byDay
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .slice(0, 10)
                  .map(({ date, count }) => (
                    <li
                      key={date}
                      className="flex items-center justify-between border-b border-slate-100 py-1 last:border-0"
                    >
                      <span>{date}</span>
                      <span className="font-medium">{count}</span>
                    </li>
                  ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-medium text-slate-700">
              Top referrers
            </h3>
            {data.byReferrer.length === 0 ? (
              <p className="text-sm text-slate-500">No referrer data yet.</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {data.byReferrer
                  .sort((a, b) => b.count - a.count)
                  .slice(0, 8)
                  .map(({ referrer, count }) => (
                    <li
                      key={referrer}
                      className="flex items-center justify-between gap-2 border-b border-slate-100 py-1 last:border-0"
                    >
                      <span className="max-w-[200px] truncate" title={referrer}>
                        {referrer}
                      </span>
                      <span className="font-medium">{count}</span>
                    </li>
                  ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-medium text-slate-700">
              Recent clicks
            </h3>
            {data.recentClicks.length === 0 ? (
              <p className="text-sm text-slate-500">No clicks yet.</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {data.recentClicks.map((c, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-2 border-b border-slate-100 py-1 last:border-0"
                  >
                    <span className="truncate text-slate-500">
                      {c.referrer || "Direct"}
                    </span>
                    <span className="flex-shrink-0 text-slate-600">
                      {new Date(c.clickedAt).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
      {!loading && selected && !data && (
        <p className="text-sm text-slate-500">Could not load analytics.</p>
      )}
    </section>
  );
}
