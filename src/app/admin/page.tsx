"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";

interface Stats {
  users: number;
  events: number;
  vendors: number;
  pendingVendors: number;
}

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user?.role === "ADMIN") {
      fetchStats();
    }
  }, [authLoading, user]);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (res.ok) setStats(data.stats);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <div className="text-center py-16 text-gray-500">Loading...</div>;

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-red-500 mb-2">Access Denied</h1>
        <p className="text-gray-500">You need admin privileges to access this page.</p>
      </div>
    );
  }

  const statCards = stats
    ? [
        { label: "Total Users", value: stats.users, color: "bg-indigo-500" },
        { label: "Total Events", value: stats.events, color: "bg-emerald-500" },
        { label: "Total Vendors", value: stats.vendors, color: "bg-blue-500" },
        { label: "Pending Approvals", value: stats.pendingVendors, color: "bg-amber-500" },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading statistics...</div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statCards.map((stat) => (
              <div key={stat.label} className="card">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                    <span className="text-white text-lg font-bold">{stat.value}</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link href="/admin/users" className="card hover:shadow-md transition-shadow">
              <h3 className="text-lg font-semibold mb-2">Manage Users</h3>
              <p className="text-gray-500 text-sm">View and manage all registered users.</p>
            </Link>
            <Link href="/admin/vendors" className="card hover:shadow-md transition-shadow">
              <h3 className="text-lg font-semibold mb-2">Manage Vendors</h3>
              <p className="text-gray-500 text-sm">Approve or reject vendor listings.</p>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
