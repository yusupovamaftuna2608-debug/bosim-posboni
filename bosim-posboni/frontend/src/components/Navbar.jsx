'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const navItems = [
    { href: '/readings', label: 'Kundalik' },
    { href: '/medications', label: 'Dorilar' },
    { href: '/care-links', label: 'Yaqinlar' },
    { href: '/profile', label: 'Profil' },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href={user ? '/readings' : '/'} className="flex items-center gap-2 font-bold text-rose-600 text-lg">
          <span>❤️</span>
          <span>Bosim Posboni</span>
        </Link>

        {user ? (
          <nav className="flex items-center gap-2 sm:gap-4">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    active
                      ? 'bg-rose-50 text-rose-600'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              onClick={logout}
              className="ml-1 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
            >
              Chiqish
            </button>
          </nav>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-rose-600"
            >
              Kirish
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 rounded-xl text-sm font-medium bg-rose-600 text-white hover:bg-rose-700 transition"
            >
              Ro‘yxatdan o‘tish
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}