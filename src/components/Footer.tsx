import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-bold text-indigo-600 mb-2">EventWise Rwanda</h3>
            <p className="text-sm text-gray-500">
              Your one-stop platform for planning and managing events in Rwanda.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Quick Links</h4>
            <ul className="space-y-1 text-sm text-gray-500">
              <li><Link href="/events" className="hover:text-indigo-600">Events</Link></li>
              <li><Link href="/vendors" className="hover:text-indigo-600">Vendors</Link></li>
              <li><Link href="/budget" className="hover:text-indigo-600">Budget Planner</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Contact</h4>
            <ul className="space-y-1 text-sm text-gray-500">
              <li>Kigali, Rwanda</li>
              <li>info@eventwise.rw</li>
              <li>+250 788 000 000</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-200 mt-8 pt-4 text-center text-sm text-gray-400">
          &copy; {new Date().getFullYear()} EventWise Rwanda. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
