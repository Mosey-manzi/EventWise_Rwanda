"use client";

import { useState } from "react";
import Link from "next/link";

interface VendorRec {
  id: string;
  name: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  images: string[];
  category: string;
  avgPrice: number;
  packages: {
    id: string;
    title: string;
    description: string;
    price: number;
    features: string[];
    tier: string;
  }[];
}

interface CategoryRec {
  category: string;
  categoryId: string;
  vendors: VendorRec[];
}

interface BudgetResult {
  tier: string;
  budget: number;
  totalEstimate: number;
  withinBudget: boolean;
  recommendations: CategoryRec[];
}

export default function BudgetPage() {
  const [budget, setBudget] = useState("");
  const [tier, setTier] = useState("STANDARD");
  const [result, setResult] = useState<BudgetResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!budget || Number(budget) <= 0) {
      setError("Please enter a valid budget");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/budget/recommend?budget=${budget}&tier=${tier}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const tierInfo = [
    { value: "BUDGET", label: "Budget", desc: "Affordable options that fit tight budgets", color: "border-green-300" },
    { value: "STANDARD", label: "Standard", desc: "Quality vendors with balanced pricing", color: "border-blue-300" },
    { value: "PREMIUM", label: "Premium", desc: "Top-tier vendors for luxury events", color: "border-purple-300" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-2">Budget Recommendation Engine</h1>
      <p className="text-gray-500 mb-8">Get smart vendor recommendations based on your event budget.</p>

      <div className="card mb-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Event Budget (RWF)
            </label>
            <input
              type="number"
              className="input max-w-md"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g. 5000000"
              min="0"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Package Tier
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {tierInfo.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTier(t.value)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    tier === t.value ? `${t.color} bg-gray-50 ring-2 ring-indigo-200` : "border-gray-200"
                  }`}
                >
                  <h3 className="font-semibold mb-1">{t.label}</h3>
                  <p className="text-sm text-gray-500">{t.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>}

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Finding recommendations..." : "Get Recommendations"}
          </button>
        </form>
      </div>

      {result && (
        <div>
          {/* Summary */}
          <div className={`card mb-8 ${result.withinBudget ? "bg-green-50 border-green-200" : "bg-yellow-50 border-yellow-200"}`}>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold mb-1">
                  {result.withinBudget ? "Within Budget!" : "Over Budget"}
                </h2>
                <p className="text-gray-600">
                  Estimated total: <span className="font-semibold">{result.totalEstimate.toLocaleString()} RWF</span>
                </p>
                <p className="text-gray-500 text-sm">
                  Your budget: {result.budget.toLocaleString()} RWF | Tier: {result.tier}
                </p>
              </div>
              {!result.withinBudget && (
                <p className="text-sm text-yellow-700 bg-yellow-100 px-3 py-1 rounded-full">
                  Over by {(result.totalEstimate - result.budget).toLocaleString()} RWF
                </p>
              )}
            </div>
          </div>

          {/* Recommendations by category */}
          <div className="space-y-8">
            {result.recommendations.map((cat) => (
              <div key={cat.categoryId}>
                <h3 className="text-xl font-semibold mb-4">{cat.category}</h3>
                {cat.vendors.length === 0 ? (
                  <div className="card text-gray-500 text-sm">No vendors available in this category.</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {cat.vendors.map((vendor) => (
                      <Link key={vendor.id} href={`/vendors/${vendor.id}`} className="card hover:shadow-md transition-shadow">
                        <h4 className="font-semibold mb-1">{vendor.name}</h4>
                        <p className="text-sm text-gray-500 mb-2 line-clamp-2">{vendor.description}</p>
                        {vendor.packages.length > 0 && (
                          <p className="text-indigo-600 font-medium text-sm">
                            {vendor.packages[0].price.toLocaleString()} RWF
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">{vendor.address}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
