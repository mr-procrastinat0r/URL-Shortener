"use client";

import { useState } from "react";

type Props = { onCreated: (shortCode: string) => void };

export function ShortenForm({ onCreated }: Props) {
  const [url, setUrl] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    shortUrl: string;
    shortCode: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);
    if (!url.trim()) {
      setError("Please enter a URL");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url.trim(),
          customSlug: customSlug.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to shorten");
        return;
      }
      setResult({ shortUrl: data.shortUrl, shortCode: data.shortCode });
      onCreated(data.shortCode);
      setUrl("");
      setCustomSlug("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="glass-card p-6 sm:p-7">
      <h2 className="text-lg font-semibold text-slate-900 mb-4 sm:text-xl">
        Create short link
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="url" className="block text-sm font-medium text-slate-700 mb-1">
            Long URL
          </label>
          <input
            id="url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/page"
            className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25"
            disabled={loading}
          />
        </div>
        <div>
          <label htmlFor="slug" className="block text-sm font-medium text-slate-700 mb-1">
            Custom short code <span className="text-ink-400 font-normal">(optional)</span>
          </label>
          <input
            id="slug"
            type="text"
            value={customSlug}
            onChange={(e) => setCustomSlug(e.target.value)}
            placeholder="e.g. my-page — leave empty for auto NLP"
            className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25"
            disabled={loading}
          />
          <p className="mt-1 text-xs text-slate-500">
            Leave empty to auto-generate a readable code from the URL.
          </p>
        </div>
        {error && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
        {result && (
          <div className="flex flex-col items-start gap-2 rounded-xl border border-accent/25 bg-accent/5 p-3 sm:flex-row sm:items-center">
            <span className="flex-shrink-0 text-sm text-slate-700">Short URL:</span>
            <a
              href={result.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="max-w-full truncate text-sm font-medium text-accent"
            >
              {result.shortUrl}
            </a>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(result.shortUrl);
              }}
              className="primary-button px-4 py-1.5 text-xs sm:text-sm"
            >
              Copy
            </button>
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className="primary-button w-full sm:w-auto"
        >
          {loading ? "Shortening…" : "Shorten"}
        </button>
      </form>
    </section>
  );
}
