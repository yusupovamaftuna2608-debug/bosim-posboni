  'use client';

  import { useEffect, useState, useCallback } from 'react';
  import { useRouter } from 'next/navigation';
  import { useAuth } from '../../context/AuthContext';
  import { apiRequest } from '../../lib/api';

  const STATUS_BADGES = {
    normal: { label: 'Normal', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    elevated: { label: 'Biroz yuqori', className: 'bg-amber-50 text-amber-700 border-amber-200' },
    high: { label: 'Yuqori', className: 'bg-orange-50 text-orange-700 border-orange-200' },
    crisis: { label: 'Xavfli (Kriz)', className: 'bg-rose-100 text-rose-800 border-rose-300' },
    low: { label: 'Past bosim', className: 'bg-sky-50 text-sky-700 border-sky-200' },
  };

  export default function ReadingsPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    const [readings, setReadings] = useState([]);
    const [stats, setStats] = useState(null);
    const [statusFilter, setStatusFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [alertBanner, setAlertBanner] = useState('');

    const [form, setForm] = useState({
      systolic: '',
      diastolic: '',
      pulse: '',
      note: '',
    });

    const fetchReadings = useCallback(async () => {
      try {
        setLoading(true);
        const query = statusFilter ? `?status=${statusFilter}&limit=30` : '?limit=30';
        const [listData, statsData] = await Promise.all([
          apiRequest(`/readings${query}`),
          apiRequest('/readings/stats').catch(() => null),
        ]);
        setReadings(listData.readings || []);
        if (statsData?.stats) setStats(statsData.stats);
      } catch (err) {
        setError(err.message || "Ma'lumotlarni yuklashda xatolik");
      } finally {
        setLoading(false);
      }
    }, [statusFilter]);

    useEffect(() => {
      if (!authLoading && !user) {
        router.push('/login');
        return;
      }
      if (user) {
        fetchReadings();
      }
    }, [user, authLoading, router, fetchReadings]);

    const handleCreate = async (e) => {
      e.preventDefault();
      setError('');
      setAlertBanner('');
      setSubmitting(true);

      try {
        const payload = {
          systolic: Number(form.systolic),
          diastolic: Number(form.diastolic),
          ...(form.pulse ? { pulse: Number(form.pulse) } : {}),
          note: form.note,
        };

        const data = await apiRequest('/readings', {
          method: 'POST',
          body: JSON.stringify(payload),
        });

        if (data.alertSent) {
          setAlertBanner('⚠️ Diqqat! Qon bosimi me’yordan chetga chiqdi — yaqinlaringizga Telegram xabari yuborildi.');
        }

        setForm({ systolic: '', diastolic: '', pulse: '', note: '' });
        fetchReadings();
      } catch (err) {
        setError(err.message || 'Saqlashda xatolik yuz berdi');
      } finally {
        setSubmitting(false);
      }
    };

    const handleDelete = async (id) => {
      if (!confirm("Ushbu o'lchovni o'chirmoqchimisiz?")) return;
      try {
        await apiRequest(`/readings/${id}`, { method: 'DELETE' });
        setReadings((prev) => prev.filter((item) => item._id !== id));
      } catch (err) {
        setError(err.message || "O'chirishda xatolik");
      }
    };

    if (authLoading || (!user && loading)) {
      return <p className="text-center text-slate-500 py-12">Yuklanmoqda...</p>;
    }

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Qon bosimi kundaligi</h1>
          <p className="text-sm text-slate-500">Salom, {user?.name}! Bugungi ko‘rsatkichlaringizni kiriting.</p>
        </div>

        {/* Statistika kartalari */}
        {stats && stats.totalCount > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <p className="text-xs text-slate-500">O‘rtacha Sistolik</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{Math.round(stats.avgSystolic || 0)}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <p className="text-xs text-slate-500">O‘rtacha Diastolik</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{Math.round(stats.avgDiastolic || 0)}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <p className="text-xs text-slate-500">O‘rtacha Puls</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {stats.avgPulse ? Math.round(stats.avgPulse) : '—'}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <p className="text-xs text-slate-500">Jami o‘lchovlar</p>
              <p className="text-2xl font-bold text-rose-600 mt-1">{stats.totalCount}</p>
            </div>
          </div>
        )}

        {alertBanner && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 font-medium text-sm">
            {alertBanner}
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {error}
          </div>
        )}

        {/* Yangi o'lchov qo'shish formasi */}
        <form
          onSubmit={handleCreate}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4"
        >
          <h2 className="font-bold text-slate-900">Yangi o‘lchov qo‘shish</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Yuqori bosim (Sistolik) *
              </label>
              <input
                type="number"
                required
                min={50}
                max={300}
                placeholder="120"
                value={form.systolic}
                onChange={(e) => setForm({ ...form, systolic: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Pastki bosim (Diastolik) *
              </label>
              <input
                type="number"
                required
                min={30}
                max={200}
                placeholder="80"
                value={form.diastolic}
                onChange={(e) => setForm({ ...form, diastolic: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Puls (zarba/daq)
              </label>
              <input
                type="number"
                min={30}
                max={250}
                placeholder="72"
                value={form.pulse}
                onChange={(e) => setForm({ ...form, pulse: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Izoh (masalan: ertalab uyg'onganda, dori ichishdan oldin...)"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-rose-600 text-white font-semibold hover:bg-rose-700 disabled:opacity-50 transition"
            >
              {submitting ? 'Saqlanmoqda...' : 'Saqlash'}
            </button>
          </div>
        </form>

        {/* O'lchovlar tarixi va filtr */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-slate-900">O‘lchovlar tarixi</h2>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value="">Barcha holatlar</option>
              <option value="normal">Normal</option>
              <option value="elevated">Biroz yuqori</option>
              <option value="high">Yuqori</option>
              <option value="crisis">Xavfli (Kriz)</option>
              <option value="low">Past bosim</option>
            </select>
          </div>

          {loading ? (
            <p className="text-slate-500 text-sm">Yuklanmoqda...</p>
          ) : readings.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500">
              Hozircha o‘lchovlar mavjud emas. Yuqoridagi forma orqali birinchi o‘lchovni qo‘shing!
            </div>
          ) : (
            <div className="space-y-3">
              {readings.map((item) => {
                const badge = STATUS_BADGES[item.status] || STATUS_BADGES.normal;
                return (
                  <div
                    key={item._id}
                    className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-xl font-extrabold text-slate-900">
                          {item.systolic}/{item.diastolic} <span className="text-xs font-normal text-slate-500">mmHg</span>
                        </span>
                        {item.pulse && (
                          <span className="text-sm text-slate-600">❤️ {item.pulse} bpm</span>
                        )}
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badge.className}`}>
                          {badge.label}
                        </span>
                      </div>

                      {item.note && <p className="text-sm text-slate-600">{item.note}</p>}
                      <p className="text-xs text-slate-400">
                        {new Date(item.measuredAt || item.createdAt).toLocaleString('uz-UZ')}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDelete(item._id)}
                      className="self-end sm:self-center px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                    >
                      O‘chirish
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }