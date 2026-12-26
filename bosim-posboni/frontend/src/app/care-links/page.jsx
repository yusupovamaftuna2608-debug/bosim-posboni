'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../lib/api';

export default function CareLinksPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [asPatient, setAsPatient] = useState([]);
  const [asCaregiver, setAsCaregiver] = useState([]);
  const [relation, setRelation] = useState("Oila a'zosi");
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [selectedPatientReadings, setSelectedPatientReadings] = useState(null);
  const [selectedPatientName, setSelectedPatientName] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchLinks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/care-links');
      setAsPatient(data.asPatient || []);
      setAsCaregiver(data.asCaregiver || []);
    } catch (err) {
      setError(err.message || "Bog'lanishlarni yuklashda xatolik");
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
      fetchLinks();
    }
  }, [user, authLoading, router, fetchLinks]);

  const handleGenerateCode = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const data = await apiRequest('/care-links/invite', {
        method: 'POST',
        body: JSON.stringify({ relation }),
      });
      setMessage(`Yangi taklif kodi yaratildi: ${data.link.inviteCode}`);
      fetchLinks();
    } catch (err) {
      setError(err.message || 'Kod yaratishda xatolik');
    }
  };

  const handleAcceptCode = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await apiRequest('/care-links/accept', {
        method: 'POST',
        body: JSON.stringify({ inviteCode: inviteCodeInput }),
      });
      setInviteCodeInput('');
      setMessage("Bemor bilan muvaffaqiyatli bog'landingiz!");
      fetchLinks();
    } catch (err) {
      setError(err.message || "Kod bo'yicha ulanishda xatolik");
    }
  };

  const handleViewReadings = async (patientId, patientName) => {
    setError('');
    setSelectedPatientName(patientName);
    try {
      const data = await apiRequest(`/care-links/patients/${patientId}/readings?limit=10`);
      setSelectedPatientReadings(data.readings || []);
    } catch (err) {
      setError(err.message || "Bemor o'lchovlarini olishda xatolik");
    }
  };

  if (authLoading || (!user && loading)) {
    return <p className="text-center text-slate-500 py-12">Yuklanmoqda...</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Yaqinlar bilan bog‘lanish</h1>
        <p className="text-sm text-slate-500">
          Yaqiningizga taklif kodini yuboring yoki bemorning kodini kiritib holatini kuzating.
        </p>
      </div>

      {message && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          {message}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Taklif kodi yaratish */}
        <form
          onSubmit={handleGenerateCode}
          className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4"
        >
          <h2 className="font-bold text-slate-900">Taklif kodi yaratish (Bemor uchun)</h2>
          <p className="text-xs text-slate-500">
            Kod yarating va uni yaqiningizga yuboring.
          </p>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Kimligingiz</label>
            <input
              type="text"
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              placeholder="Masalan: Farzandi, Turmush o'rtog'i"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-rose-600 text-white font-semibold hover:bg-rose-700 transition"
          >
            Kod yaratish
          </button>
        </form>

        {/* Kodni qabul qilish */}
        <form
          onSubmit={handleAcceptCode}
          className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4"
        >
          <h2 className="font-bold text-slate-900">Kod orqali ulanish (Yaqin uchun)</h2>
          <p className="text-xs text-slate-500">
            Bemor bergan 6 xonali kodni kiriting.
          </p>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Taklif kodi</label>
            <input
              type="text"
              required
              value={inviteCodeInput}
              onChange={(e) => setInviteCodeInput(e.target.value.toUpperCase())}
              placeholder="MASALAN: 9A4F12"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 uppercase"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition"
          >
            Ulanish
          </button>
        </form>
      </div>

      {/* Mening taklif kodlarim */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
        <h2 className="font-bold text-slate-900">Yaratilgan kodlar va ulangan yaqinlar</h2>
        {asPatient.length === 0 ? (
          <p className="text-sm text-slate-500">Hozircha taklif kodlari yaratilmagan.</p>
        ) : (
          <div className="space-y-2">
            {asPatient.map((link) => (
              <div
                key={link._id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-sm"
              >
                <div>
                  <span className="font-mono font-bold text-rose-600 mr-3">{link.inviteCode}</span>
                  <span className="text-slate-700">{link.relation}</span>
                </div>
                <span className="text-xs font-medium text-slate-600">
                  {link.approved
                    ? `Ulangan: ${link.caregiverId?.name || 'Yaqin'}`
                    : 'Kutilmoqda'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Men kuzatayotgan bemorlar */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h2 className="font-bold text-slate-900">Men kuzatayotgan bemorlar</h2>
        {asCaregiver.length === 0 ? (
          <p className="text-sm text-slate-500">Hozircha ulangan bemorlar yo‘q.</p>
        ) : (
          <div className="space-y-2">
            {asCaregiver.map((link) => (
              <div
                key={link._id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-slate-900">{link.patientId?.name}</p>
                  <p className="text-xs text-slate-500">{link.patientId?.phone}</p>
                </div>
                <button
                  onClick={() => handleViewReadings(link.patientId?._id, link.patientId?.name)}
                  className="px-4 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100"
                >
                  O‘lchovlarni ko‘rish
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedPatientReadings && (
          <div className="mt-4 pt-4 border-t border-slate-200 space-y-2">
            <h3 className="font-bold text-sm text-slate-800">
              {selectedPatientName} — oxirgi o‘lchovlar
            </h3>
            {selectedPatientReadings.length === 0 ? (
              <p className="text-xs text-slate-500">O‘lchovlar topilmadi.</p>
            ) : (
              selectedPatientReadings.map((r) => (
                <div
                  key={r._id}
                  className="p-3 rounded-xl border border-slate-200 flex items-center justify-between text-sm"
                >
                  <span className="font-bold">
                    {r.systolic}/{r.diastolic} mmHg{' '}
                    {r.pulse ? `• ❤️ ${r.pulse}` : ''}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(r.measuredAt || r.createdAt).toLocaleString('uz-UZ')}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}