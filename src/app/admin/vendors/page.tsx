"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";

interface VendorItem {
  id: string;
  name: string;
  description: string;
  approved: boolean;
  category: { name: string };
  user: { name: string; email: string };
  createdAt: string;
}

export default function AdminVendorsPage() {
  const { user, loading: authLoading } = useAuth();
  const [vendors, setVendors] = useState<VendorItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user?.role === "ADMIN") {
      fetchVendors();
    }
  }, [authLoading, user]);

  const fetchVendors = async () => {
    try {
      const res = await fetch("/api/admin/vendors");
      const data = await res.json();
      if (res.ok) setVendors(data.vendors || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const toggleApproval = async (id: string, approved: boolean) => {
    const res = await fetch(`/api/admin/vendors/${id}/approve`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved: !approved }),
    });
    if (res.ok) {
      setVendors(vendors.map((v) => (v.id === id ? { ...v, approved: !approved } : v)));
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

  const pending = vendors.filter((v) => !v.approved);
  const approved = vendors.filter((v) => v.approved);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Manage Vendors</h1>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading vendors...</div>
      ) : (
        <>
          {/* Pending Approvals */}
          {pending.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">
                Pending Approvals ({pending.length})
              </h2>
              <div className="space-y-3">
                {pending.map((vendor) => (
                  <div key={vendor.id} className="card border-l-4 border-l-amber-400">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <Link href={`/vendors/${vendor.id}`} className="font-semibold text-indigo-600 hover:underline">
                          {vendor.name}
                        </Link>
                        <span className="badge bg-gray-100 text-gray-700 ml-2">{vendor.category.name}</span>
                        <p className="text-sm text-gray-500 mt-1">{vendor.description}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          Submitted by {vendor.user.name} ({vendor.user.email})
                        </p>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => toggleApproval(vendor.id, false)}
                          className="btn-success text-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => toggleApproval(vendor.id, true)}
                          className="btn-danger text-sm"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Approved Vendors */}
          <h2 className="text-xl font-semibold mb-4">
            Approved Vendors ({approved.length})
          </h2>
          <div className="card overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Name</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Category</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Owner</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {approved.map((v) => (
                  <tr key={v.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm">
                      <Link href={`/vendors/${v.id}`} className="text-indigo-600 hover:underline">
                        {v.name}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500">{v.category.name}</td>
                    <td className="py-3 px-4">
                      <span className="badge bg-green-100 text-green-700">Approved</span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500">{v.user.name}</td>
                    <td className="py-3 px-4 text-sm text-gray-500">
                      {new Date(v.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleApproval(v.id, true)}
                        className="text-sm text-amber-600 hover:text-amber-700"
                      >
                        Revoke
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
