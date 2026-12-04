'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  IdCard,
  Lock,
  Mail,
  RefreshCw,
  ShieldAlert,
  User,
} from 'lucide-react';
import {
  ambilCaptcha,
  daftar,
  masuk,
  simpanUserTampilan,
  AuthError,
} from '@/lib/auth';

const REFRESH_DETIK = 60;

type Captcha = { id: string; image: string };
type Pesan = { jenis: 'sukses' | 'galat' | 'terkunci'; teks: string };

function LogoBlc({ ukuran = 60 }: { ukuran?: number }) {
  return (
    <div
      className="inline-flex items-center justify-center rounded-full bg-white p-1 shadow-lg ring-4 ring-white/30"
      style={{ width: ukuran, height: ukuran }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/blc/logo-blc-icon.png"
        alt="Logo BLC Surabaya"
        className="h-full w-full rounded-full object-contain"
      />
    </div>
  );
}

export default function AuthCard({
  modeAwal,
}: {
  modeAwal: 'login' | 'register';
}) {
  const [isRegister, setIsRegister] = useState(modeAwal === 'register');

  // --- STATE LOGIN ---
  const [login, setLogin] = useState('');
  const [passwordLogin, setPasswordLogin] = useState('');
  const [lihatPasswordLogin, setLihatPasswordLogin] = useState(false);
  const [capsLockAktif, setCapsLockAktif] = useState(false);
  const [captchaWajib, setCaptchaWajib] = useState(false);
  const [captcha, setCaptcha] = useState<Captcha | null>(null);
  const [jawabanCaptcha, setJawabanCaptcha] = useState('');
  const [sisaPercobaan, setSisaPercobaan] = useState<number | null>(null);
  const [terkunci, setTerkunci] = useState(false);
  const [memuatCaptcha, setMemuatCaptcha] = useState(false);
  const [loadingLogin, setLoadingLogin] = useState(false);
  const [pesanLogin, setPesanLogin] = useState<Pesan | null>(null);
  const [goyangLogin, setGoyangLogin] = useState(false);

  // --- STATE REGISTER ---
  const [formDaftar, setFormDaftar] = useState({
    name: '',
    nik: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [lihatPasswordDaftar, setLihatPasswordDaftar] = useState(false);
  const [lihatKonfirmasiDaftar, setLihatKonfirmasiDaftar] = useState(false);
  const [loadingDaftar, setLoadingDaftar] = useState(false);
  const [galatDaftar, setGalatDaftar] = useState('');
  const [goyangDaftar, setGoyangDaftar] = useState(false);

  // --- STATE SUKSES BERSAMA ---
  const [suksesModal, setSuksesModal] = useState<{
    judul: string;
    deskripsi: string;
    tujuan: string;
  } | null>(null);
  const [refreshDetik, setRefreshDetik] = useState(REFRESH_DETIK);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, []);

  const gantiMode = (registerMode: boolean) => {
    setIsRegister(registerMode);
    setPesanLogin(null);
    setGalatDaftar('');
    if (typeof window !== 'undefined') {
      const pathBaru = registerMode ? '/register' : '/login';
      if (window.location.pathname !== pathBaru) {
        window.history.replaceState(null, '', pathBaru);
      }
    }
  };

  const picuGoyang = (untukDaftar: boolean) => {
    if (untukDaftar) {
      setGoyangDaftar(false);
      requestAnimationFrame(() => setGoyangDaftar(true));
    } else {
      setGoyangLogin(false);
      requestAnimationFrame(() => setGoyangLogin(true));
    }
  };

  const muatCaptcha = useCallback(async () => {
    setMemuatCaptcha(true);
    try {
      const data = await ambilCaptcha();
      setCaptcha({ id: data.id, image: data.image });
      setRefreshDetik(data.refresh_in || REFRESH_DETIK);
      setJawabanCaptcha('');
    } catch {
      setCaptcha(null);
    } finally {
      setMemuatCaptcha(false);
    }
  }, []);

  useEffect(() => {
    if (!captchaWajib || terkunci || !captcha) return;
    const timer = setTimeout(() => {
      muatCaptcha();
    }, refreshDetik * 1000);
    return () => clearTimeout(timer);
  }, [captchaWajib, terkunci, captcha, refreshDetik, muatCaptcha]);

  const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (terkunci) return;

    if (!login.trim()) {
      setPesanLogin({ jenis: 'galat', teks: 'NIK, username, atau email wajib diisi.' });
      picuGoyang(false);
      return;
    }
    if (!passwordLogin) {
      setPesanLogin({ jenis: 'galat', teks: 'Password wajib diisi.' });
      picuGoyang(false);
      return;
    }
    if (captchaWajib && !jawabanCaptcha.trim()) {
      setPesanLogin({ jenis: 'galat', teks: 'Captcha wajib diisi.' });
      picuGoyang(false);
      return;
    }

    setLoadingLogin(true);
    setPesanLogin(null);

    try {
      const data = await masuk({
        login: login.trim(),
        password: passwordLogin,
        captchaId: captchaWajib && captcha ? captcha.id : undefined,
        captcha: captchaWajib && captcha ? jawabanCaptcha.trim() : undefined,
      });

      simpanUserTampilan(data.user);
      const tujuan = data.user.lokasiBlcId
        ? `/dashboard/lokasi/${data.user.lokasiBlcId}`
        : data.dashboard_url || '/';

      setSuksesModal({
        judul: 'Login Berhasil!',
        deskripsi: `Selamat datang kembali, ${data.user.name || login.trim()}. Mengalihkan ke halaman tujuan...`,
        tujuan,
      });
      redirectTimer.current = setTimeout(() => window.location.assign(tujuan), 1800);
    } catch (err) {
      picuGoyang(false);

      if (!(err instanceof AuthError)) {
        setPesanLogin({
          jenis: 'galat',
          teks: 'Koneksi ke server gagal. Coba beberapa saat lagi.',
        });
        return;
      }

      if (err.status === 423 || err.data.locked === true) {
        setTerkunci(true);
        setCaptchaWajib(false);
        setPesanLogin({
          jenis: 'terkunci',
          teks: err.message || 'Akun terkunci. Hubungi admin untuk membukanya.',
        });
        return;
      }

      setPesanLogin({
        jenis: 'galat',
        teks: err.message || 'Username atau password belum sesuai.',
      });
      setPasswordLogin('');
      setSisaPercobaan(
        typeof err.data.attempts_left === 'number' ? err.data.attempts_left : null
      );

      if (err.data.captcha_required === true) {
        setCaptchaWajib(true);
        void muatCaptcha();
      }
    } finally {
      setLoadingLogin(false);
    }
  };

  const nikValid = formDaftar.nik.length === 16;
  const panjangPasswordValid =
    formDaftar.password.length >= 8 && formDaftar.password.length <= 12;
  const konfirmasiCocok =
    formDaftar.password_confirmation.length > 0 &&
    formDaftar.password === formDaftar.password_confirmation;

  const handleDaftarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const nilai = name === 'nik' ? value.replace(/\D/g, '').slice(0, 16) : value;
    setFormDaftar((prev) => ({ ...prev, [name]: nilai }));
    if (galatDaftar) setGalatDaftar('');
  };

  const handleRegisterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setGalatDaftar('');

    if (!formDaftar.name.trim()) {
      setGalatDaftar('Nama lengkap wajib diisi.');
      picuGoyang(true);
      return;
    }
    if (!nikValid) {
      setGalatDaftar('NIK harus terdiri dari 16 digit angka.');
      picuGoyang(true);
      return;
    }
    if (!formDaftar.email.trim()) {
      setGalatDaftar('Alamat email wajib diisi.');
      picuGoyang(true);
      return;
    }
    if (!panjangPasswordValid) {
      setGalatDaftar('Password harus 8 hingga 12 karakter.');
      picuGoyang(true);
      return;
    }
    if (!konfirmasiCocok) {
      setGalatDaftar('Konfirmasi password belum sama dengan password.');
      picuGoyang(true);
      return;
    }

    setLoadingDaftar(true);

    try {
      const data = await daftar({
        ...formDaftar,
        name: formDaftar.name.trim(),
        email: formDaftar.email.trim(),
      });
      simpanUserTampilan(data.user);
      const tujuan = data.dashboard_url || '/';

      setSuksesModal({
        judul: 'Registrasi Berhasil!',
        deskripsi: `Akun atas nama ${formDaftar.name.trim()} sudah aktif. Mengalihkan...`,
        tujuan,
      });
      redirectTimer.current = setTimeout(() => window.location.assign(tujuan), 1800);
    } catch (err) {
      picuGoyang(true);
      setGalatDaftar(
        err instanceof AuthError
          ? err.message
          : 'Koneksi ke server gagal. Coba beberapa saat lagi.'
      );
    } finally {
      setLoadingDaftar(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes auth-shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
        @keyframes auth-pop {
          0% { opacity: 0; transform: scale(0.92) translateY(8px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes auth-progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        .auth-shake { animation: auth-shake 0.42s cubic-bezier(.36,.07,.19,.97) both; }
        .auth-pop { animation: auth-pop 0.35s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .auth-progress { animation: auth-progress 1.8s linear forwards; }
      `}</style>

      <div className="relative flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#fff5e8] via-[#fffdf9] to-[#ffe4c4] px-4 py-8 sm:px-6">
        {/* MODAL SUKSES INTERAKTIF */}
        {suksesModal && (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="auth-success-title"
            aria-describedby="auth-success-desc"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          >
            <div className="auth-pop w-full max-w-md rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-2xl">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-emerald-50">
                <Check size={40} strokeWidth={3} />
              </div>

              <h2 id="auth-success-title" className="text-2xl font-black text-slate-900">
                {suksesModal.judul}
              </h2>
              <p id="auth-success-desc" className="mt-2 text-sm text-slate-600">
                {suksesModal.deskripsi}
              </p>

              <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="auth-progress h-full rounded-full bg-gradient-to-r from-[#F7931E] to-emerald-500" />
              </div>

              <button
                type="button"
                onClick={() => {
                  if (redirectTimer.current) clearTimeout(redirectTimer.current);
                  window.location.assign(suksesModal.tujuan);
                }}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EA580C] via-[#F7931E] to-[#FFB04D] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:brightness-105"
              >
                Lanjutkan Sekarang
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* TOMBOL KEMBALI KE BERANDA */}
        <div className="mb-5 flex w-full max-w-[920px] items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/90 px-4 py-2 text-xs font-bold text-slate-600 shadow-sm transition hover:border-[#F7931E] hover:text-[#F7931E]"
          >
            <ArrowLeft size={14} />
            Kembali ke Beranda
          </Link>

          <div className="flex items-center gap-2 text-xs font-bold text-[#EA580C]">
            <span className="relative block h-9 w-20 shrink-0 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/blc/logo-blc.png" alt="Logo BLC Surabaya" className="absolute left-0 top-1/2 h-20 w-20 max-w-none -translate-y-1/2" />
            </span>
          </div>
        </div>

        {/* KARTU UTAMA DUAL-PANEL MELENGKUNG SEPERTI REFERENSI */}
        <div className="relative w-full max-w-[920px] overflow-hidden rounded-[30px] bg-white shadow-[0_25px_70px_-15px_rgba(247,147,30,0.3)] ring-1 ring-amber-100 md:min-h-[590px]">
          {/* HEADER MOBILE (UNTUK LAYAR KECIL < md) */}
          <div className="flex flex-col items-center rounded-b-[44px] bg-gradient-to-br from-[#EA580C] via-[#F7931E] to-[#FFB04D] px-6 py-7 text-center text-white md:hidden">
            <LogoBlc ukuran={56} />
            <h2 className="mt-3 text-xl font-black">
              {isRegister ? 'Selamat Datang Kembali!' : 'Halo, Selamat Datang!'}
            </h2>
            <p className="mt-1 text-xs text-orange-50">
              {isRegister ? 'Sudah punya akun BLC?' : 'Belum punya akun peserta?'}
            </p>
            <button
              type="button"
              onClick={() => gantiMode(!isRegister)}
              className="mt-4 rounded-full border-2 border-white px-7 py-1.5 text-xs font-bold text-white transition hover:bg-white hover:text-[#F7931E]"
            >
              {isRegister ? 'Masuk' : 'Daftar'}
            </button>
          </div>

          {/* PANEL FORM REGISTER (SISI KIRI DI DESKTOP) */}
          <div
            onAnimationEnd={() => setGoyangDaftar(false)}
            className={`w-full px-6 py-8 transition-all duration-500 sm:px-10 md:absolute md:left-0 md:top-0 md:flex md:h-full md:w-1/2 md:items-center ${
              isRegister
                ? 'block opacity-100 md:pointer-events-auto md:z-10'
                : 'hidden md:pointer-events-none md:z-0 md:flex md:opacity-0'
            } ${goyangDaftar ? 'auth-shake' : ''}`}
          >
            <form onSubmit={handleRegisterSubmit} noValidate className="w-full space-y-3.5">
              <div className="mb-4 text-center">
                <h1 className="text-2xl font-black text-slate-900">Daftar Akun</h1>
                <p className="mt-1 text-xs text-slate-500">
                  Buat akun peserta BLC Surabaya
                </p>
              </div>

              {galatDaftar && (
                <div
                  role="alert"
                  className="auth-pop flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-500" />
                  <span className="font-semibold">{galatDaftar}</span>
                </div>
              )}

              <div className="relative">
                <input
                  type="text"
                  name="name"
                  value={formDaftar.name}
                  onChange={handleDaftarChange}
                  autoComplete="name"
                  placeholder="Nama Lengkap"
                  disabled={loadingDaftar}
                  className="w-full rounded-xl bg-slate-100 py-3 pl-4 pr-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#F7931E]"
                />
                <User
                  size={16}
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>

              <div>
                <div className="relative">
                  <input
                    type="text"
                    name="nik"
                    inputMode="numeric"
                    autoComplete="off"
                    value={formDaftar.nik}
                    onChange={handleDaftarChange}
                    placeholder="NIK (16 digit)"
                    maxLength={16}
                    disabled={loadingDaftar}
                    className="w-full rounded-xl bg-slate-100 py-3 pl-4 pr-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#F7931E]"
                  />
                  <IdCard
                    size={16}
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
                {formDaftar.nik.length > 0 && (
                  <p
                    className={`mt-1 text-right text-[11px] font-semibold ${
                      nikValid ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  >
                    {formDaftar.nik.length}/16 digit {nikValid ? '✓' : ''}
                  </p>
                )}
              </div>

              <div className="relative">
                <input
                  type="email"
                  name="email"
                  value={formDaftar.email}
                  onChange={handleDaftarChange}
                  autoComplete="email"
                  placeholder="Email"
                  disabled={loadingDaftar}
                  className="w-full rounded-xl bg-slate-100 py-3 pl-4 pr-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#F7931E]"
                />
                <Mail
                  size={16}
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>

              <div>
                <div className="relative">
                  <input
                    type={lihatPasswordDaftar ? 'text' : 'password'}
                    name="password"
                    value={formDaftar.password}
                    onChange={handleDaftarChange}
                    autoComplete="new-password"
                    placeholder="Password (8–12 karakter)"
                    maxLength={12}
                    disabled={loadingDaftar}
                    className="w-full rounded-xl bg-slate-100 py-3 pl-4 pr-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#F7931E]"
                  />
                  <button
                    type="button"
                    onClick={() => setLihatPasswordDaftar((v) => !v)}
                    aria-label={lihatPasswordDaftar ? 'Sembunyikan password' : 'Tampilkan password'}
                    className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-[#F7931E]"
                    tabIndex={-1}
                  >
                    {lihatPasswordDaftar ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {formDaftar.password.length > 0 && (
                  <p
                    className={`mt-1 text-right text-[11px] font-semibold ${
                      panjangPasswordValid ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  >
                    {panjangPasswordValid
                      ? 'Panjang password sesuai ✓'
                      : `${formDaftar.password.length} / 8–12 karakter`}
                  </p>
                )}
              </div>

              <div>
                <div className="relative">
                  <input
                    type={lihatKonfirmasiDaftar ? 'text' : 'password'}
                    name="password_confirmation"
                    value={formDaftar.password_confirmation}
                    onChange={handleDaftarChange}
                    autoComplete="new-password"
                    placeholder="Konfirmasi Password"
                    maxLength={12}
                    disabled={loadingDaftar}
                    className="w-full rounded-xl bg-slate-100 py-3 pl-4 pr-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#F7931E]"
                  />
                  <button
                    type="button"
                    onClick={() => setLihatKonfirmasiDaftar((v) => !v)}
                    aria-label={
                      lihatKonfirmasiDaftar ? 'Sembunyikan konfirmasi' : 'Tampilkan konfirmasi'
                    }
                    className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-[#F7931E]"
                    tabIndex={-1}
                  >
                    {lihatKonfirmasiDaftar ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {formDaftar.password_confirmation.length > 0 && (
                  <p
                    className={`mt-1 text-right text-[11px] font-semibold ${
                      konfirmasiCocok ? 'text-emerald-600' : 'text-red-500'
                    }`}
                  >
                    {konfirmasiCocok ? 'Password cocok ✓' : 'Password belum cocok'}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loadingDaftar}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EA580C] via-[#F7931E] to-[#FFB04D] py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingDaftar ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Mendaftarkan...
                  </>
                ) : (
                  'Daftar Sekarang'
                )}
              </button>
            </form>
          </div>

          {/* PANEL FORM LOGIN (SISI KANAN DI DESKTOP) */}
          <div
            onAnimationEnd={() => setGoyangLogin(false)}
            className={`w-full px-6 py-8 transition-all duration-500 sm:px-10 md:absolute md:right-0 md:top-0 md:flex md:h-full md:w-1/2 md:items-center ${
              !isRegister
                ? 'block opacity-100 md:pointer-events-auto md:z-10'
                : 'hidden md:pointer-events-none md:z-0 md:flex md:opacity-0'
            } ${goyangLogin ? 'auth-shake' : ''}`}
          >
            <form
              method="post"
              action="/login"
              noValidate
              onSubmit={handleLoginSubmit}
              className="w-full space-y-4"
            >
              <div className="mb-6 text-center">
                <h1 className="text-3xl font-black text-slate-900">Login</h1>
                <p className="mt-1 text-xs text-slate-500">
                  Masuk ke akun BLC Surabaya Anda
                </p>
              </div>

              {pesanLogin && (
                <div
                  role="alert"
                  className={`auth-pop flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                    pesanLogin.jenis === 'terkunci'
                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                      : 'border-red-200 bg-red-50 text-red-700'
                  }`}
                >
                  {pesanLogin.jenis === 'terkunci' ? (
                    <ShieldAlert size={16} className="mt-0.5 shrink-0 text-amber-600" />
                  ) : (
                    <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-500" />
                  )}
                  <div className="flex-1">
                    <p className="font-semibold">{pesanLogin.teks}</p>
                    {pesanLogin.jenis === 'galat' &&
                      sisaPercobaan !== null &&
                      sisaPercobaan > 0 && (
                        <p className="mt-0.5 text-[11px]">
                          Sisa percobaan: <strong>{sisaPercobaan}x</strong>
                        </p>
                      )}
                  </div>
                </div>
              )}

              <div className="relative">
                <input
                  id="login"
                  type="text"
                  name="login"
                  inputMode="text"
                  autoComplete="username"
                  placeholder="NIK, Username, atau Email"
                  maxLength={255}
                  value={login}
                  onChange={(e) => {
                    setLogin(e.target.value);
                    if (pesanLogin) setPesanLogin(null);
                  }}
                  disabled={terkunci || loadingLogin}
                  className="w-full rounded-xl bg-slate-100 py-3.5 pl-4 pr-11 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#F7931E] disabled:opacity-60"
                />
                <User
                  size={17}
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />
              </div>

              <div>
                <div className="relative">
                  <input
                    id="password"
                    type={lihatPasswordLogin ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    placeholder="Password"
                    value={passwordLogin}
                    onChange={(e) => {
                      setPasswordLogin(e.target.value);
                      if (pesanLogin) setPesanLogin(null);
                    }}
                    onKeyUp={(e) => setCapsLockAktif(e.getModifierState('CapsLock'))}
                    disabled={terkunci || loadingLogin}
                    className="w-full rounded-xl bg-slate-100 py-3.5 pl-4 pr-20 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#F7931E] disabled:opacity-60"
                  />
                  <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setLihatPasswordLogin((v) => !v)}
                      aria-label={lihatPasswordLogin ? 'Sembunyikan password' : 'Tampilkan password'}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-[#F7931E]"
                      tabIndex={-1}
                    >
                      {lihatPasswordLogin ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <Lock size={16} className="pointer-events-none text-slate-500" />
                  </div>
                </div>
                {capsLockAktif && (
                  <p className="mt-1 text-right text-[11px] font-bold text-amber-600">
                    Caps Lock aktif
                  </p>
                )}
              </div>

              {captchaWajib && !terkunci && (
                <div className="auth-pop rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                  <div className="mb-2 flex items-center gap-2">
                    {captcha ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={captcha.image}
                        alt="Captcha"
                        className="h-12 w-44 rounded border border-slate-200 bg-white object-contain"
                      />
                    ) : (
                      <div className="flex h-12 w-44 items-center justify-center rounded border border-slate-200 bg-white text-xs text-slate-400">
                        {memuatCaptcha ? 'Memuat...' : 'Gagal memuat'}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => muatCaptcha()}
                      disabled={memuatCaptcha}
                      aria-label="Muat ulang captcha"
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-200 bg-white text-[#F7931E] hover:bg-orange-50"
                    >
                      <RefreshCw size={15} className={memuatCaptcha ? 'animate-spin' : ''} />
                    </button>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="Masukkan angka captcha"
                    maxLength={10}
                    value={jawabanCaptcha}
                    onChange={(e) => setJawabanCaptcha(e.target.value.replace(/\D/g, ''))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#F7931E]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loadingLogin || terkunci}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C2410C] via-[#F7931E] to-[#FFB04D] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingLogin ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Memeriksa akun...
                  </>
                ) : (
                  'Login'
                )}
              </button>

              <p className="pt-2 text-center text-xs text-slate-500">
                Atau kembali ke{' '}
                <Link href="/lokasi" className="font-semibold text-[#F7931E] hover:underline">
                  Lokasi BLC Surabaya
                </Link>
              </p>
            </form>
          </div>

          {/* PANEL GESER MELENGKUNG BERWARNA LOGO BLC (#F7931E) UNTUK DESKTOP */}
          <div
            className={`hidden md:flex md:absolute md:top-0 md:z-20 md:h-full md:w-1/2 md:flex-col md:items-center md:justify-center md:bg-gradient-to-br md:from-[#EA580C] md:via-[#F7931E] md:to-[#FFB04D] md:p-10 md:text-center md:text-white md:shadow-2xl md:transition-all md:duration-700 md:ease-in-out ${
              isRegister
                ? 'md:left-1/2 md:rounded-l-[125px] md:rounded-r-none'
                : 'md:left-0 md:rounded-l-none md:rounded-r-[125px]'
            }`}
          >
            {/* Ornamen lembut */}
            <div aria-hidden="true" className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-12 -right-10 h-44 w-44 rounded-full bg-amber-200/20 blur-xl" />

            <div className="relative z-10 flex flex-col items-center">
              <LogoBlc ukuran={68} />

              <h2 className="mt-5 text-3xl font-black tracking-tight text-white">
                {isRegister ? 'Selamat Datang!' : 'Halo, Selamat Datang!'}
              </h2>

              <p className="mt-2 max-w-[260px] text-xs leading-5 text-orange-50/95 sm:text-sm">
                {isRegister
                  ? 'Sudah punya akun BLC Surabaya? Masuk untuk melanjutkan aktivitas Anda.'
                  : 'Belum punya akun? Daftar sekarang untuk mengikuti pelatihan gratis di BLC Surabaya.'}
              </p>

              <button
                type="button"
                onClick={() => gantiMode(!isRegister)}
                className="mt-6 rounded-full border-2 border-white px-9 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-white hover:text-[#F7931E]"
              >
                {isRegister ? 'Masuk' : 'Daftar'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
