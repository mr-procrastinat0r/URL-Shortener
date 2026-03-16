"use client";

import { useState, useCallback, useEffect } from "react";
import { ShortenForm } from "@/components/ShortenForm";
import { UrlList } from "@/components/UrlList";
import { AnalyticsTab } from "@/components/AnalyticsTab";
import { FavouritesTab } from "@/components/FavouritesTab";

type Tab = "shorten" | "analytics" | "favourites";

const TABS: { id: Tab; label: string }[] = [
  { id: "shorten", label: "Shorten" },
  { id: "analytics", label: "Analytics" },
  { id: "favourites", label: "Favourites" },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("shorten");
  const [myShortCodes, setMyShortCodes] = useState<string[]>([]);
  const [favourites, setFavourites] = useState<Set<string>>(new Set());

  const loadStored = useCallback(() => {
    try {
      const raw = localStorage.getItem("shortener-my-codes");
      if (raw) setMyShortCodes(JSON.parse(raw));
      const fav = localStorage.getItem("shortener-favourites");
      if (fav) setFavourites(new Set(JSON.parse(fav)));
    } catch {
      setMyShortCodes([]);
      setFavourites(new Set());
    }
  }, []);

  useEffect(() => {
    loadStored();
  }, [loadStored]);

  const addShortCode = useCallback((shortCode: string) => {
    setMyShortCodes((prev) => {
      const next = prev.includes(shortCode) ? prev : [shortCode, ...prev];
      localStorage.setItem("shortener-my-codes", JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleFavourite = useCallback((shortCode: string) => {
    setFavourites((prev) => {
      const next = new Set(prev);
      if (next.has(shortCode)) next.delete(shortCode);
      else next.add(shortCode);
      localStorage.setItem(
        "shortener-favourites",
        JSON.stringify(Array.from(next))
      );
      return next;
    });
  }, []);

  return (
    <div className="space-y-6">
      <section className="glass-card px-6 py-5 sm:px-7 sm:py-6 mb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="secondary-pill mb-2 w-max">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Live URL shortener
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Shorten long links into clean, shareable URLs.
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-600">
              Generate readable slugs with NLP, track clicks over time, and keep your
              favourite links one tap away.
            </p>
          </div>
        </div>
      </section>

      <nav className="flex gap-1 rounded-full border border-white/60 bg-white/70 p-1 text-sm shadow-sm backdrop-blur">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex-1 rounded-full py-2.5 px-4 font-medium border transition-colors ${
              activeTab === id ? "tab-active" : "tab-inactive"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {activeTab === "shorten" && (
        <>
          <ShortenForm onCreated={addShortCode} />
          <UrlList
            shortCodes={myShortCodes}
            favourites={favourites}
            onToggleFavourite={toggleFavourite}
            onRefresh={loadStored}
          />
        </>
      )}

      {activeTab === "analytics" && (
        <AnalyticsTab shortCodes={myShortCodes} />
      )}

      {activeTab === "favourites" && (
        <FavouritesTab
          favourites={favourites}
          onToggleFavourite={toggleFavourite}
        />
      )}
    </div>
  );
}
