"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  budget: number;
  category: string;
  status: string;
  user: { id: string; name: string };
}

export default function EventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    fetchEvents();
  }, [category]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.set("category", category);
      const res = await fetch(`/api/events?${params}`);
      const data = await res.json();
      setEvents(data.events || []);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteEvent = async (id: string) => {
    if (!confirm("Are you sure you want to delete this event?")) return;
    await fetch(`/api/events/${id}`, { method: "DELETE" });
    setEvents(events.filter((e) => e.id !== id));
  };

  const filtered = events.filter(
    (e) =>
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.location.toLowerCase().includes(search.toLowerCase())
  );

  const statusColor: Record<string, string> = {
    DRAFT: "bg-gray-100 text-gray-700",
    PUBLISHED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
    COMPLETED: "bg-blue-100 text-blue-700",
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold">Events</h1>
        {user && (
          <Link href="/events/create" className="btn-primary">
            Create Event
          </Link>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <input
          type="text"
          className="input max-w-md"
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input max-w-xs"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          <option value="Wedding">Wedding</option>
          <option value="Corporate">Corporate</option>
          <option value="Birthday">Birthday</option>
          <option value="Conference">Conference</option>
          <option value="Concert">Concert</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading events...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No events found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((event) => (
            <div key={event.id} className="card hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <span className={`badge ${statusColor[event.status] || "bg-gray-100"}`}>
                  {event.status}
                </span>
                <span className="text-sm text-gray-500">{event.category}</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">{event.title}</h3>
              <p className="text-gray-500 text-sm mb-3 line-clamp-2">{event.description}</p>
              <div className="space-y-1 text-sm text-gray-500 mb-4">
                <p>{new Date(event.date).toLocaleDateString()}</p>
                <p>{event.location}</p>
                <p className="font-medium text-indigo-600">
                  Budget: {event.budget.toLocaleString()} RWF
                </p>
              </div>
              <p className="text-xs text-gray-400 mb-3">By {event.user.name}</p>
              {user && (user.id === event.user.id || user.role === "ADMIN") && (
                <div className="flex gap-2">
                  <Link href={`/events/${event.id}/edit`} className="btn-secondary text-sm flex-1 text-center">
                    Edit
                  </Link>
                  <button onClick={() => deleteEvent(event.id)} className="btn-danger text-sm flex-1">
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
