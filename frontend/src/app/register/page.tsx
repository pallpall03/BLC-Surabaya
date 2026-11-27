<<<<<<< HEAD
import FormDaftarAkun from "./FormDaftarAkun";

export default function RegisterPage() {
  return <FormDaftarAkun />;
}
=======
'use client';

import { useState } from 'react';
import { daftar, simpanUserTampilan, AuthError } from '@/lib/auth';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    nik: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // NIK hanya angka, maksimal 16 digit
    const nilai = name === 'nik' ? value.replace(/\D/g, '').slice(0, 16) : value;
    setFormData(prev => ({ ...prev, [name]: nilai }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const data = await daftar(formData);

      simpanUserTampilan(data.user);
      setMessage({ type: 'success', text: 'Registrasi berhasil! Anda sudah masuk...' });
      setTimeout(() => window.location.assign(data.dashboard_url || '/'), 1500);
    } catch (galat) {
      setMessage({
        type: 'error',
        text: galat instanceof AuthError ? galat.message : 'Koneksi ke server gagal',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex flex-col items-center justify-center h-screen p-6">
        <div className="w-full max-w-md space-y-6 bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-center text-gray-800">Daftar Akun Baru</h2>
          <p className="text-center text-gray-600">
            Daftar akun untuk mengikuti pelatihan atau berkunjung ke BLC Surabaya.
          </p>
          
          {message.text && (
            <div className={`p-3 rounded-md text-sm ${
              message.type === 'success' 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {message.text}
            </div>
          )}
          
          <form method="post" action="/register" onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                NIK (16 digit)
              </label>
              <input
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
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password (8–12 karakter)
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={8}
                maxLength={12}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Konfirmasi Password
              </label>
              <input
                type="password"
                name="password_confirmation"
                value={formData.password_confirmation}
                onChange={handleChange}
                required
                maxLength={12}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>



            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2 px-4 rounded-md font-medium transition ${
                loading 
                  ? 'bg-gray-300 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {loading ? 'Menyimpan...' : 'Daftar Sekarang'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
>>>>>>> 7d8f78ec6c7639b6d7ec30d9477c0c69b54b5b29
