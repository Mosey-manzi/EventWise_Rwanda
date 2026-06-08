"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface Package {
  id: string;
  tier: string;
  title: string;
  description: string;
  price: number;
  features: string[];
}

interface Vendor {
  id: string;
  name: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  images: string[];
  approved: boolean;
  category: { name: string };
  packages: Package[];
  user: { name: string };
}

export default function VendorDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVendor();
  }, [id]);

  const fetchVendor = async () => {
    try {
      const res = await fetch(`/api/vendors/${id}`);
      const data = await res.json();
      if (res.ok) setVendor(data.vendor);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-16 text-gray-500">Loading...</div>;
  if (!vendor) return <div className="text-center py-16 text-gray-500">Vendor not found.</div>;

  const tierColors: Record<string, string> = {
    BUDGET: "border-green-200 bg-green-50",
    STANDARD: "border-blue-200 bg-blue-50",
    PREMIUM: "border-purple-200 bg-purple-50",
  };

  const tierBadgeColors: Record<string, string> = {
    BUDGET: "bg-green-100 text-green-700",
    STANDARD: "bg-blue-100 text-blue-700",
    PREMIUM: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="card mb-8">
        <div className="flex flex-col md:flex-row gap-6">
          {vendor.images.length > 0 && (
            <div className="md:w-1/3">
              <div className="w-full h-64 bg-gray-100 rounded-lg overflow-hidden">
                <img src={vendor.images[0]} alt={vendor.name} className="w-full h-full object-cover" />
              </div>
              {vendor.images.length > 1 && (
                <div className="flex gap-2 mt-2">
                  {vendor.images.slice(1, 4).map((img, i) => (
                    <div key={i} className="w-20 h-20 bg-gray-100 rounded overflow-hidden">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className={vendor.images.length > 0 ? "md:w-2/3" : "w-full"}>
            <div className="flex items-center gap-3 mb-3">
              <span className="badge bg-indigo-100 text-indigo-700">{vendor.category.name}</span>
              {vendor.approved ? (
                <span className="badge bg-green-100 text-green-700">Verified</span>
              ) : (
                <span className="badge bg-yellow-100 text-yellow-700">Pending Approval</span>
              )}
            </div>
            <h1 className="text-3xl font-bold mb-3">{vendor.name}</h1>
            <p className="text-gray-600 mb-4">{vendor.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-500">
              <p><span className="font-medium text-gray-700">Phone:</span> {vendor.phone}</p>
              <p><span className="font-medium text-gray-700">Email:</span> {vendor.email}</p>
              <p><span className="font-medium text-gray-700">Address:</span> {vendor.address}</p>
              <p><span className="font-medium text-gray-700">Listed by:</span> {vendor.user.name}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Packages */}
      <h2 className="text-2xl font-bold mb-6">Pricing Packages</h2>
      {vendor.packages.length === 0 ? (
        <div className="card text-center text-gray-500 py-8">No packages available yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {vendor.packages.map((pkg) => (
            <div key={pkg.id} className={`card border-2 ${tierColors[pkg.tier] || ""}`}>
              <span className={`badge ${tierBadgeColors[pkg.tier] || ""} mb-3`}>{pkg.tier}</span>
              <h3 className="text-lg font-semibold mb-1">{pkg.title}</h3>
              <p className="text-gray-500 text-sm mb-3">{pkg.description}</p>
              <p className="text-2xl font-bold text-indigo-600 mb-4">
                {pkg.price.toLocaleString()} <span className="text-sm font-normal text-gray-500">RWF</span>
              </p>
              {Array.isArray(pkg.features) && pkg.features.length > 0 && (
                <ul className="space-y-2">
                  {pkg.features.map((f, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <svg className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
