"use client";

import { useState, useRef, useEffect } from "react";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";

interface SearchResults {
  guests: { id: string; fullName: string; phone: string }[];
  bookings: { id: string; bookingId: string; guest: { fullName: string }; room: { number: string }; status: string }[];
  rooms: { id: string; number: string; type: string; status: string }[];
}

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    if (val.length < 2) {
      setResults(null);
      setOpen(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(val)}`);
        const data = await res.json();
        setResults(data);
        setOpen(true);
      } finally {
        setLoading(false);
      }
    }, 300);
  }

  function clearSearch() {
    setQuery("");
    setResults(null);
    setOpen(false);
  }

  const hasResults =
    results &&
    (results.guests.length > 0 || results.bookings.length > 0 || results.rooms.length > 0);

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
        <Input
          type="text"
          placeholder="Search guests, bookings, rooms..."
          value={query}
          onChange={handleChange}
          onFocus={() => results && setOpen(true)}
          className="pl-9 pr-8 h-10 bg-slate-50 border-slate-200 focus:bg-white"
        />
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-xl z-50 max-h-96 overflow-y-auto">
          {loading && (
            <div className="p-4 text-center text-slate-500 text-sm">Searching...</div>
          )}
          {!loading && !hasResults && query.length >= 2 && (
            <div className="p-4 text-center text-slate-500 text-sm">No results found</div>
          )}
          {!loading && results?.bookings.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase bg-slate-50">
                Bookings
              </div>
              {results.bookings.map((b) => (
                <button
                  key={b.id}
                  className="w-full text-left px-4 py-3 hover:bg-blue-50 flex items-center justify-between border-b border-slate-50 last:border-0"
                  onClick={() => {
                    router.push(b.status === "ACTIVE" ? `/checkout?bookingId=${b.bookingId}` : `/guests`);
                    clearSearch();
                  }}
                >
                  <div>
                    <p className="font-medium text-sm text-slate-800">{b.bookingId}</p>
                    <p className="text-xs text-slate-500">
                      {b.guest.fullName} · Room {b.room.number}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${b.status === "ACTIVE" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"}`}>
                    {b.status}
                  </span>
                </button>
              ))}
            </div>
          )}
          {!loading && results?.guests.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase bg-slate-50">
                Guests
              </div>
              {results.guests.map((g) => (
                <button
                  key={g.id}
                  className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-slate-50 last:border-0"
                  onClick={() => {
                    router.push(`/guests`);
                    clearSearch();
                  }}
                >
                  <p className="font-medium text-sm text-slate-800">{g.fullName}</p>
                  <p className="text-xs text-slate-500">{g.phone}</p>
                </button>
              ))}
            </div>
          )}
          {!loading && results?.rooms.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase bg-slate-50">
                Rooms
              </div>
              {results.rooms.map((r) => (
                <button
                  key={r.id}
                  className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-slate-50 last:border-0"
                  onClick={() => {
                    router.push(`/rooms`);
                    clearSearch();
                  }}
                >
                  <p className="font-medium text-sm text-slate-800">Room {r.number}</p>
                  <p className="text-xs text-slate-500">
                    {r.type} · {r.status}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
