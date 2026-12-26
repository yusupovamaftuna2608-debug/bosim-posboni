'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../lib/api';

export default function MedicationsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    dosage: '',
    timesText: '08:00, 20:00',
    notes: '',
  });

  const fetchMedications = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/medications');
      setMedications(data.medications || []);
    } catch (err) {
      setError(err.message || 'Dorilarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      fetchMedications();
    }
  }, [user, authLoading, router, fetchMedications]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const scheduleTimes = form.timesText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await apiRequest('/medications', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name,
          dosage: form.dosage,
          scheduleTimes,
          notes: form.notes,
        }),
      });

      setForm({ name: '', dosage: '', timesText: '08:00, 20:00', notes: '' });
      fetchMedications();
    } catch (err) {
      setError(err.message || "Dori qo'shishda xatolik");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLog = async (id, status = 'taken') => {
    try {
      const data = await apiRequest(`/medications/${id}/log`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      });
      setMedications((prev) =>
        prev.map((med) => (med._id === id ? data.medication : med))
      );
    } catch (err) {
      setError(err.message || 'Qayd etishda xatolik');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Ushbu dorini o'chirmoqchimisiz?")) return;
    try {
      await apiRequest(`/medications/${id}`, { method: 'DELETE' });
      setMedications((prev) => prev.filter((med) => med._id !== id));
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
        <h1 className="text-2xl font-bold text-slate-900">Dorilar jadvali</h1>
        <p className="text-sm text-slate-500">
          Kunlik dorilaringizni kiriting va qabul qilingan vaqtlarni belgilab boring.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4"
      >
        <h2 className="font-bold text-slate-900">Yangi dori qo‘shish</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Dori nomi *</label>
            <input
              type="text"
              required
              placeholder="Masalan: Amlodipin"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Dozasi *</label>
            <input
              type="text"
              required
              placeholder="Masalan: 5 mg"
              value={form.dosage}
              onChange={(e) => setForm({ ...form, dosage: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Vaqtlari (vergul bilan)
            </label>
            <input
              type="text"
              placeholder="08:00, 20:00"
              value={form.timesText}
              onChange={(e) => setForm({ ...form, timesText: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Qo‘shimcha eslatma (masalan: ovqatdan keyin)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-rose-600 text-white font-semibold hover:bg-rose-700 disabled:opacity-50 transition"
          >
            {submitting ? 'Saqlanmoqda...' : 'Qo‘shish'}
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-slate-500 text-sm">Yuklanmoqda...</p>
      ) : medications.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500">
          Hozircha dorilar ro‘yxati bo‘sh.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {medications.map((med) => {
            const lastLog = med.logs?.[med.logs.length - 1];
            return (
              <div
                key={med._id}
                className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-lg text-slate-900">{med.name}</h3>
                      <p className="text-sm text-rose-600 font-medium">{med.dosage}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(med._id)}
                      className="text-xs text-slate-400 hover:text-rose-600"
                    >
                      O‘chirish
                    </button>
                  </div>

                  {med.scheduleTimes?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {med.scheduleTimes.map((time, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                        >
                          🕒 {time}
                        </span>
                      ))}
                    </div>
                  )}

                  {med.notes && <p className="text-xs text-slate-500 mt-2">{med.notes}</p>}

                  {lastLog && (
                    <p className="text-xs text-emerald-700 mt-3">
                      Oxirgi qayd: {lastLog.status === 'taken' ? 'Ichildi' : 'O‘tkazib yuborildi'} —{' '}
                      {new Date(lastLog.takenAt).toLocaleString('uz-UZ')}
                    </p>
                  )}
                </div>

                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => handleLog(med._id, 'taken')}
                    className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
                  >
                    ✅ Ichdim
                  </button>
                  <button
                    onClick={() => handleLog(med._id, 'skipped')}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-medium hover:bg-slate-200 transition"
                  >
                    O‘tkazildi
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}