"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { setTokens } from "../../lib/api";

export default function RegisterPage() {
  const { login } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError("Iltimos, ismingizni kiriting");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Emailni to'liq kiriting (masalan: ism@gmail.com)");
      return;
    }

    setLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${apiUrl}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Ro'yxatdan o'tishda xato yuz berdi");
        return;
      }

      const accessToken = data.accessToken || data.token;
      if (accessToken || data.refreshToken) {
        setTokens({
          accessToken,
          refreshToken: data.refreshToken,
        });
      }

      const userToSave = data.user
        ? {
            ...data.user,
            name:
              data.user.name ||
              data.user.fullName ||
              data.user.firstName ||
              trimmedName,
          }
        : { name: trimmedName, email: trimmedEmail };

      localStorage.setItem("user", JSON.stringify(userToSave));
      if (login) {
        login(userToSave, accessToken);
      }

      window.location.href = "/";
    } catch {
      setError("Serverga ulanib bo'lmadi. Backend (5000-port) yoniqligini tekshiring.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white p-8 rounded-2xl border border-slate-200 shadow-lg space-y-5"
      >
        <div className="text-center">
          <div className="text-3xl mb-2">💗</div>
          <h1 className="text-2xl font-bold text-slate-900">Ro&apos;yxatdan o&apos;tish</h1>
          <p className="text-sm text-slate-500 mt-1">
            Bosim Posboni hisobingizni yarating
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm text-center">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Ismingiz
            </label>
            <input
              type="text"
              placeholder="Ismingizni kiriting"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Email manzil
            </label>
            <input
              type="email"
              placeholder="ism@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Parol
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 pr-11 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-rose-600 cursor-pointer text-sm"
                aria-label={showPassword ? "Parolni yashirish" : "Parolni ko'rsatish"}
                title={showPassword ? "Parolni yashirish" : "Parolni ko'rsatish"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-rose-600 hover:bg-rose-700 text-white font-semibold py-2.5 rounded-xl transition disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Ro'yxatdan o'tilmoqda..." : "Ro'yxatdan o'tish"}
        </button>

        <p className="text-center text-sm text-slate-500">
          Allaqachon hisobingiz bormi?{" "}
          <Link href="/login" className="text-rose-600 font-medium hover:underline">
            Kirish
          </Link>
        </p>
      </form>
    </div>
  );
}