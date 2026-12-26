'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { apiRequest, getAccessToken } from '../lib/api';

export default function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState(null);
  const [medCount, setMedCount] = useState(0);

  useEffect(() => {
    if (!user || !getAccessToken()) return;

    Promise.all([
      apiRequest('/readings/stats').catch(() => null),
      apiRequest('/medications').catch(() => null),
    ]).then(([statsData, medsData]) => {
      if (statsData?.stats) setStats(statsData.stats);
      if (medsData?.medications) setMedCount(medsData.medications.length);
    });
  }, [user]);

  if (authLoading) {
    return <p className="text-center text-slate-500 py-20">Yuklanmoqda...</p>;
  }

  if (!user) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-14 space-y-16">
        <div className="text-center space-y-5 max-w-2xl mx-auto">
          <span className="inline-block px-4 py-1.5 rounded-full bg-rose-50 text-rose-600 text-xs font-semibold border border-rose-200">
            💗 Sog‘lig‘ingiz doimiy nazoratda
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
            Bosim Posboni — <span className="text-rose-600">qon bosimi</span> va dorilar kundaligi
          </h1>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            Kunlik bosim ko‘rsatkichlarini saqlang, dori vaqtlarini unutmang va xavfli holatlarda yaqinlaringizga tezkor xabar yuboring.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              href="/register"
              className="px-7 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-sm transition"
            >
              Ro‘yxatdan o‘tish
            </Link>
            <Link
              href="/login"
              className="px-7 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold border border-slate-300 transition"
            >
              Kirish
            </Link>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-5">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="text-2xl">📊</div>
            <h3 className="font-bold text-slate-900">Aniq statistika</h3>
            <p className="text-sm text-slate-500">
              Sistolik, diastolik bosim va pulsingizning o‘rtacha qiymatlari bir joyda.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="text-2xl">💊</div>
            <h3 className="font-bold text-slate-900">Dorilar jadvali</h3>
            <p className="text-sm text-slate-500">
              Kunlik dorilarni vaqt bo‘yicha kiriting va bir bosishda belgilang.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="text-2xl">🛡️</div>
            <h3 className="font-bold text-slate-900">Yaqinlar nazorati</h3>
            <p className="text-sm text-slate-500">
              Bosim me’yordan chiqsa, yaqinlaringizga avtomatik xabar yuboriladi.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div className="bg-gradient-to-r from-rose-600 via-rose-500 to-pink-500 text-white p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-xs font-medium">
            Shaxsiy boshqaruv paneli
          </span>
          <h1 className="text-3xl font-extrabold">
            Salom, {user?.name || (typeof window !== 'undefined' && JSON.parse(localStorage.getItem('user') || '{}')?.name) || 'Foydalanuvchi'}! 👋
          </h1>
          <p className="text-rose-100 text-sm max-w-md">
            Bugungi qon bosimi o‘lchovingiz va dori qabul qilish vaqtlaringizni belgilashni unutmang.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/readings"
            className="px-5 py-2.5 rounded-xl bg-white text-rose-600 font-semibold text-sm hover:bg-rose-50 shadow-sm transition"
          >
            + O‘lchov qo‘shish
          </Link>
          <Link
            href="/medications"
            className="px-5 py-2.5 rounded-xl bg-rose-700/60 hover:bg-rose-700 text-white font-semibold text-sm border border-white/20 transition"
          >
            Dorilar
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500">O‘rtacha Sistolik</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">
            {stats?.avgSystolic ? Math.round(stats.avgSystolic) : '—'}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">mmHg</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500">O‘rtacha Diastolik</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">
            {stats?.avgDiastolic ? Math.round(stats.avgDiastolic) : '—'}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">mmHg</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500">Jami o‘lchovlar</p>
          <p className="text-3xl font-extrabold text-rose-600 mt-1">
            {stats?.totalCount || 0}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">saqlangan</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500">Faol dorilar</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1">{medCount}</p>
          <p className="text-[11px] text-slate-400 mt-1">ro‘yxatda</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/readings"
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-md transition space-y-2"
        >
          <div className="text-2xl">❤️</div>
          <h3 className="font-bold text-slate-900">Qon bosimi</h3>
          <p className="text-xs text-slate-500">O‘lchov qo‘shish va tarix</p>
        </Link>
        <Link
          href="/medications"
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-md transition space-y-2"
        >
          <div className="text-2xl">💊</div>
          <h3 className="font-bold text-slate-900">Dorilar jadvali</h3>
          <p className="text-xs text-slate-500">Kunlik dorilarni belgilash</p>
        </Link>
        <Link
          href="/care-links"
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-md transition space-y-2"
        >
          <div className="text-2xl">👨‍👩‍👧</div>
          <h3 className="font-bold text-slate-900">Yaqinlar</h3>
          <p className="text-xs text-slate-500">Ogohlantirish ulashish</p>
        </Link>
        <Link
          href="/profile"
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-md transition space-y-2"
        >
          <div className="text-2xl">👤</div>
          <h3 className="font-bold text-slate-900">Profil</h3>
          <p className="text-xs text-slate-500">Shaxsiy sozlamalar</p>
        </Link>
      </div>
    </div>
  );
}