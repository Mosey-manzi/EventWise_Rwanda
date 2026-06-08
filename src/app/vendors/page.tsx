"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

interface Category {
  id: string;
  name: string;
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
  category: { id: string; name: string };
  packages: { id: string; tier: string; price: number; title: string }[];
}

export default function VendorsPage() {
  const { user } = useAuth();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchVendors();
  }, [activeCategory]);

  const fetchCategories = async () => {
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(data.categories || []);
  };

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeCategory) params.set("categoryId", activeCategory);
      const res = await fetch(`/api/vendors?${params}`);
      const data = await res.json();
      setVendors(data.vendors || []);
    } catch {
      setVendors([]);
    } finally {
      setLoading(false);
    }
  };

  const filtered = vendors.filter(
    (v) =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.description.toLowerCase().includes(search.toLowerCase())
  );

  const getMinPrice = (vendor: Vendor) => {
    if (!vendor.packages.length) return null;
    return Math.min(...vendor.packages.map((p) => p.price));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold">Vendors</h1>
        {user && (
          <Link href="/vendors/create" className="btn-primary">
            Add Vendor
          </Link>
        )}
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setActiveCategory("")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            !activeCategory ? "bg-indigo-500 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeCategory === cat.id ? "bg-indigo-500 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <input
        type="text"
        className="input max-w-md mb-6"
        placeholder="Search vendors..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading vendors...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No vendors found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((vendor) => {
            const minPrice = getMinPrice(vendor);
            return (
              <Link key={vendor.id} href={`/vendors/${vendor.id}`} className="card hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <span className="badge bg-indigo-100 text-indigo-700">{vendor.category.name}</span>
                  {!vendor.approved && <span className="badge bg-yellow-100 text-yellow-700">Pending</span>}
                </div>
                {vendor.images.length > 0 && (
                  <div className="w-full h-40 bg-gray-100 rounded-lg mb-3 overflow-hidden">
                    <img src={vendor.images[0]} alt={vendor.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <h3 className="text-lg font-semibold mb-1">{vendor.name}</h3>
                <p className="text-gray-500 text-sm mb-3 line-clamp-2">{vendor.description}</p>
                <div className="text-sm text-gray-500 space-y-1">
                  <p>{vendor.address}</p>
                  {minPrice && (
                    <p className="text-indigo-600 font-medium">
                      From {minPrice.toLocaleString()} RWF
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
