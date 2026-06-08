"use client";

import Link from "next/link";
import { useAuth } from "./AuthProvider";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="text-xl font-bold text-indigo-600">
              EventWise
            </Link>
            <div className="hidden md:flex ml-10 space-x-8">
              <Link href="/events" className="text-gray-600 hover:text-indigo-600 transition-colors">
                Events
              </Link>
              <Link href="/vendors" className="text-gray-600 hover:text-indigo-600 transition-colors">
                Vendors
              </Link>
              <Link href="/budget" className="text-gray-600 hover:text-indigo-600 transition-colors">
                Budget Planner
              </Link>
              {user?.role === "ADMIN" && (
                <Link href="/admin" className="text-gray-600 hover:text-indigo-600 transition-colors">
                  Admin
                </Link>
              )}
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <span className="text-sm text-gray-600">Hi, {user.name}</span>
                <button onClick={logout} className="text-sm text-red-500 hover:text-red-700">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm text-gray-600 hover:text-indigo-600">
                  Login
                </Link>
                <Link href="/register" className="btn-primary text-sm">
                  Register
                </Link>
              </>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 rounded-md text-gray-600 hover:text-indigo-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 py-4 px-4 space-y-3">
          <Link href="/events" className="block text-gray-600 hover:text-indigo-600" onClick={() => setMenuOpen(false)}>
            Events
          </Link>
          <Link href="/vendors" className="block text-gray-600 hover:text-indigo-600" onClick={() => setMenuOpen(false)}>
            Vendors
          </Link>
          <Link href="/budget" className="block text-gray-600 hover:text-indigo-600" onClick={() => setMenuOpen(false)}>
            Budget Planner
          </Link>
          {user?.role === "ADMIN" && (
            <Link href="/admin" className="block text-gray-600 hover:text-indigo-600" onClick={() => setMenuOpen(false)}>
              Admin
            </Link>
          )}
          <hr className="my-2" />
          {user ? (
            <>
              <span className="block text-sm text-gray-600">Hi, {user.name}</span>
              <button onClick={() => { logout(); setMenuOpen(false); }} className="text-sm text-red-500">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="block text-sm text-gray-600" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link href="/register" className="block text-sm text-indigo-600 font-medium" onClick={() => setMenuOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
