'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../lib/api';

export default function ProfilePage() {
  const { user, setUser, loading: authLoading } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [highSystolic, setHighSystolic] = useState(140);
  const [highDiastolic, setHighDiastolic] = useState(90);
  const [lowSystolic, setLowSystolic] = useState(90);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      setName(user.name || '');
      setHighSystolic(user.alertThresholds?.highSystolic ?? 140);
      setHighDiastolic(user.alertThresholds?.highDiastolic ?? 90);
      setLowSystolic(user.alertThresholds?.lowSystolic ?? 90);
    }
  }, [user, authLoading, router]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);

    try {
      const data = await apiRequest('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({
          name,
          alertThresholds: {
            highSystolic: Number(highSystolic),
            highDiastolic: Number(highDiastolic),
            lowSystolic: Number(lowSystolic),
          },
        }),
      });

      const updatedUser = data.user || {
        ...user,
        name,
        alertThresholds: {
          highSystolic: Number(highSystolic),
          highDiastolic: Number(highDiastolic),
          lowSystolic: Number(lowSystolic),
        },
      };

      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setMessage('Sozlamalar muvaffaqiyatli saqlandi!');
    } catch (err) {
      setError(err.message || 'Saqlashda xatolik');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user) {
    return <p className="text-center text-slate-500 py-12">Yuklanmoqda...</p>;
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profil va sozlamalar</h1>
        <p className="text-sm text-slate-500">Shaxsiy ma’lumotlar va bosim ogohlantirish chegaralari</p>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1 text-sm">
        <p>
          <span className="text-slate-500">Telefon:</span>{' '}
          <span className="font-semibold">{user.phone}</span>
        </p>
        <p>
          <span className="text-slate-500">Rol:</span>{' '}
          <span className="font-semibold">
            {user.role === 'caregiver' ? 'Yaqin inson' : 'Bemor'}
          </span>
        </p>
        <p>
          <span className="text-slate-500">Telegram bot:</span>{' '}
          <span className="font-semibold">
            {user.telegramChatId ? 'Ulangan ✅' : 'Hali ulanmagan'}
          </span>
        </p>
      </div>

      {message && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {message}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Ism-familiya</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Yuqori sistolik chegarasi
            </label>
            <input
              type="number"
              value={highSystolic}
              onChange={(e) => setHighSystolic(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Yuqori diastolik chegarasi
            </label>
            <input
              type="number"
              value={highDiastolic}
              onChange={(e) => setHighDiastolic(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Past sistolik chegarasi
            </label>
            <input
              type="number"
              value={lowSystolic}
              onChange={(e) => setLowSystolic(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 rounded-xl bg-rose-600 text-white font-semibold hover:bg-rose-700 disabled:opacity-50 transition"
        >
          {saving ? 'Saqlanmoqda...' : 'Saqlash'}
        </button>
      </form>
    </div>
  );
}