"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function FormDaftarAkun({
  tertanam = false,
}: {
  tertanam?: boolean;
}) {
  const [formData, setFormData] = useState({
    name: "",
    nik: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const router = useRouter();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    const nilai = name === "nik" ? value.replace(/\D/g, "").slice(0, 16) : value;
    setFormData((previous) => ({ ...previous, [name]: nilai }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (response.ok) {
        setMessage({
          type: "success",
          text: "Registrasi berhasil! Mengalihkan ke login...",
        });
        setTimeout(() => router.push("/login"), 1500);
      } else {
        const pesanField = data.errors
          ? (Object.values(data.errors).flat()[0] as string | undefined)
          : undefined;
        setMessage({
          type: "error",
          text: pesanField || data.message || "Registrasi gagal",
        });
      }
    } catch {
      setMessage({ type: "error", text: "Koneksi ke server gagal" });
    } finally {
      setLoading(false);
    }
  };

  const labelClass = tertanam
    ? "mb-1 block text-sm font-semibold text-slate-700"
    : "mb-1 block text-sm font-medium text-gray-700";
  const inputClass = tertanam
    ? "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
    : "w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500";

  const form = (
    <div
      className={
        tertanam
          ? "w-full rounded-3xl border border-orange-100 bg-white p-6 shadow-xl shadow-orange-100/60 sm:p-8"
          : "w-full max-w-md space-y-6 rounded-lg bg-white p-8 shadow-lg"
      }
    >
      <div>
        <h2 className="text-center text-2xl font-bold text-slate-800">
          {tertanam ? "Buat Akun Peserta" : "Daftar Akun Baru"}
        </h2>
        <p className="mt-2 text-center text-sm leading-6 text-slate-600">
          Daftar akun untuk mengikuti pelatihan atau berkunjung ke BLC Surabaya.
        </p>
      </div>

      {message.text && (
        <div
          role="status"
          className={`rounded-md p-3 text-sm ${
            message.type === "success"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor={`register-name-${tertanam}`} className={labelClass}>
            Nama Lengkap
          </label>
          <input
            id={`register-name-${tertanam}`}
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            autoComplete="name"
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={`register-nik-${tertanam}`} className={labelClass}>
            NIK (16 digit)
          </label>
          <input
            id={`register-nik-${tertanam}`}
            type="text"
            name="nik"
            inputMode="numeric"
            autoComplete="off"
            value={formData.nik}
            onChange={handleChange}
            required
            minLength={16}
            maxLength={16}
            pattern="[0-9]{16}"
            title="NIK harus 16 digit angka"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={`register-email-${tertanam}`} className={labelClass}>
            Email
          </label>
          <input
            id={`register-email-${tertanam}`}
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor={`register-password-${tertanam}`}
            className={labelClass}
          >
            Password (8–12 karakter)
          </label>
          <input
            id={`register-password-${tertanam}`}
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={12}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor={`register-password-confirmation-${tertanam}`}
            className={labelClass}
          >
            Konfirmasi Password
          </label>
          <input
            id={`register-password-confirmation-${tertanam}`}
            type="password"
            name="password_confirmation"
            value={formData.password_confirmation}
            onChange={handleChange}
            autoComplete="new-password"
            required
            maxLength={12}
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full rounded-xl px-4 py-3 font-semibold transition ${
            loading
              ? "cursor-not-allowed bg-gray-300 text-gray-600"
              : tertanam
                ? "bg-orange-500 text-white hover:bg-orange-600"
                : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {loading ? "Menyimpan..." : "Daftar Sekarang"}
        </button>
      </form>

      {tertanam && (
        <p className="text-center text-sm text-slate-500">
          Sudah memiliki akun?{" "}
          <a
            href="/login"
            className="font-semibold text-orange-600 hover:text-orange-700"
          >
            Masuk
          </a>
        </p>
      )}
    </div>
  );

  return tertanam ? (
    form
  ) : (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-6">
      {form}
    </div>
  );
}
