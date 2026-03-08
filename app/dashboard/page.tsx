"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Competitor {
  id: string;
  name: string;
  url: string;
  last_checked?: string;
  changes_count?: number;
}

export default function DashboardPage() {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchCompetitors();
  }, []);

  async function fetchCompetitors() {
    try {
      const res = await fetch("/api/competitors");
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      const data = await res.json();
      setCompetitors(data.competitors || []);
    } catch {
      console.error("Failed to fetch competitors");
    } finally {
      setLoading(false);
    }
  }

  async function addCompetitor(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    try {
      const res = await fetch("/api/competitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName, url: newUrl }),
      });
      if (res.ok) {
        setNewName("");
        setNewUrl("");
        setShowAdd(false);
        fetchCompetitors();
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-5 border-b border-white/5 max-w-6xl mx-auto">
        <Link href="/" className="text-lg font-bold">⚡ RivalPulse</Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-400">Dashboard</span>
          <button
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              window.location.href = "/";
            }}
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            Log out
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Your Competitors</h1>
            <p className="text-gray-400 text-sm mt-1">Monitored daily · Weekly brief every Monday</p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="bg-white text-black px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-100 transition-colors"
          >
            + Add Competitor
          </button>
        </div>

        {/* Add competitor form */}
        {showAdd && (
          <div className="bg-[#111] border border-white/10 rounded-2xl p-6 mb-6">
            <h3 className="font-semibold mb-4">Add a competitor to monitor</h3>
            <form onSubmit={addCompetitor} className="flex gap-3 flex-col sm:flex-row">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Company name"
                className="flex-1 bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500/50"
              />
              <input
                type="url"
                required
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://competitor.com"
                className="flex-1 bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500/50"
              />
              <button
                type="submit"
                disabled={adding}
                className="bg-white text-black px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
              >
                {adding ? "Adding..." : "Add"}
              </button>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="border border-white/20 px-4 py-2.5 rounded-xl text-sm hover:border-white/40"
              >
                Cancel
              </button>
            </form>
          </div>
        )}

        {/* Competitors list */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-[#111] border border-white/5 rounded-2xl p-5 animate-pulse h-20" />
            ))}
          </div>
        ) : competitors.length === 0 ? (
          <div className="bg-[#111] border border-white/10 rounded-2xl p-12 text-center">
            <div className="text-4xl mb-4">👀</div>
            <h3 className="font-semibold mb-2">No competitors yet</h3>
            <p className="text-gray-400 text-sm mb-6">Add your first competitor to start monitoring</p>
            <button
              onClick={() => setShowAdd(true)}
              className="bg-white text-black px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-100"
            >
              Add your first competitor
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {competitors.map((c) => (
              <div key={c.id} className="bg-[#111] border border-white/10 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <div className="font-semibold">{c.name}</div>
                  <div className="text-sm text-gray-400 mt-0.5">{c.url}</div>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  {c.changes_count !== undefined && c.changes_count > 0 ? (
                    <span className="bg-orange-500/20 text-orange-400 px-3 py-1 rounded-full text-xs">
                      {c.changes_count} changes
                    </span>
                  ) : (
                    <span className="bg-gray-500/20 text-gray-400 px-3 py-1 rounded-full text-xs">
                      No changes
                    </span>
                  )}
                  <span className="text-gray-500 text-xs">
                    {c.last_checked ? `Checked ${c.last_checked}` : "Pending first check"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Trial notice */}
        <div className="mt-10 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl text-sm text-blue-300 flex items-center justify-between">
          <span>🎉 You&apos;re on a 14-day free trial · <strong>10 days remaining</strong></span>
          <Link href="/billing" className="underline hover:text-blue-200">Add billing info</Link>
        </div>
      </main>
    </div>
  );
}
