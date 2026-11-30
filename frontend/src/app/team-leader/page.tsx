import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  LayoutDashboard,
  MapPin,
  UserCheck,
  UserMinus,
  Users,
} from "lucide-react";

const statistik = [
  {
    judul: "Total Instruktur",
    jumlah: "24",
    keterangan: "Instruktur terdaftar",
    icon: Users,
    iconClass: "tl-icon-green",
  },
  {
    judul: "Total Lokasi BLC",
    jumlah: "12",
    keterangan: "Lokasi tersedia",
    icon: MapPin,
    iconClass: "tl-icon-orange",
  },
  {
    judul: "Sudah Ditempatkan",
    jumlah: "18",
    keterangan: "Instruktur bertugas",
    icon: UserCheck,
    iconClass: "tl-icon-mixed",
  },
  {
    judul: "Belum Ditempatkan",
    jumlah: "6",
    keterangan: "Menunggu penugasan",
    icon: UserMinus,
    iconClass: "tl-icon-orange",
  },
];

const penempatan = [
  {
    nama: "Andi Pratama",
    program: "Microsoft Office",
    lokasi: "BLC Kecamatan A",
    jadwal: "Senin, 08.00–10.00",
    status: "Ditempatkan",
  },
  {
    nama: "Sinta Maharani",
    program: "Desain Grafis",
    lokasi: "BLC Kecamatan B",
    jadwal: "Selasa, 09.00–11.00",
    status: "Ditempatkan",
  },
  {
    nama: "Budi Santoso",
    program: "Pemrograman Dasar",
    lokasi: "Belum ditentukan",
    jadwal: "-",
    status: "Belum ditempatkan",
  },
];

export default function TeamLeaderPage() {
  return (
    <div className="tl-page">
      <section className="card tl-page-header">
        <div className="card-body d-flex align-items-center justify-content-between gap-4">
          <div>
            <p className="text-white-50 fs-8 fw-semibold text-uppercase tracking-wider mb-2">
              Dashboard Team Leader
            </p>
            <h1 className="fs-2 fw-bolder mb-2">Selamat Datang, Team Leader!</h1>
            <p className="text-white-50 fs-7 lh-lg mb-0">
              Pantau instruktur dan kelola penempatan lokasi pelatihan BLC melalui halaman ini.
            </p>
          </div>
          <span className="tl-header-icon"><LayoutDashboard size={29} /></span>
        </div>
      </section>

      <section className="row g-4">
        {statistik.map((item) => {
          const Icon = item.icon;
          return (
            <div className="col-sm-6 col-xl-3" key={item.judul}>
              <div className="card tl-stat-card h-100">
                <div className="card-body d-flex align-items-start justify-content-between gap-3">
                  <div>
                    <p className="text-muted fs-7 fw-medium mb-3">{item.judul}</p>
                    <h2 className="fs-2hx fw-bolder text-dark mb-2">{item.jumlah}</h2>
                    <p className="text-muted fs-8 mb-0">{item.keterangan}</p>
                  </div>
                  <span className={`tl-stat-icon ${item.iconClass}`}><Icon size={22} /></span>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <section className="row g-4">
        <div className="col-xl-4">
          <div className="card tl-assignment-card h-100">
            <div className="card-body p-5">
              <div className="d-flex align-items-center gap-3">
                <span className="tl-soft-icon tl-glass-panel"><CalendarDays size={23} /></span>
                <div>
                  <p className="text-white-50 fs-8 mb-1">Pengelolaan Penugasan</p>
                  <h3 className="fs-5 fw-bold mb-0">Penempatan Instruktur</h3>
                </div>
              </div>
              <p className="text-white-50 fs-7 lh-lg mt-5 mb-0">
                Team Leader bertugas menentukan instruktur, lokasi pelatihan, program, serta jadwal pelaksanaan pelatihan.
              </p>
              <div className="tl-glass-panel p-4 mt-5">
                <p className="text-white-50 fs-8 mb-1">Instruktur menunggu penempatan</p>
                <p className="fs-2 fw-bolder mb-0">6 Orang</p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-8">
          <div className="card h-100">
            <div className="card-body p-5">
              <div className="d-flex align-items-center justify-content-between gap-3">
                <div>
                  <h3 className="fw-bold text-dark mb-1">Ringkasan Penempatan</h3>
                  <p className="text-muted fs-7 mb-0">Kondisi penempatan instruktur saat ini</p>
                </div>
                <span className="tl-soft-icon tl-icon-green"><UserCheck size={22} /></span>
              </div>

              <div className="mt-6">
                <div className="d-flex justify-content-between fs-7 mb-2">
                  <span className="fw-semibold text-gray-700">Progres penempatan</span>
                  <span className="fw-bolder text-green-700">75%</span>
                </div>
                <div className="tl-progress">
                  <div className="tl-progress-bar" style={{ width: "75%" }} />
                </div>

                <div className="row g-3 mt-4">
                  <div className="col-6">
                    <div className="tl-metric-green rounded-3 p-4">
                      <p className="fs-8 text-green-700 mb-1">Sudah ditempatkan</p>
                      <p className="fs-2 fw-bolder text-green-800 mb-0">18</p>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="tl-metric-orange rounded-3 p-4">
                      <p className="fs-8 text-orange-700 mb-1">Belum ditempatkan</p>
                      <p className="fs-2 fw-bolder text-orange-700 mb-0">6</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="card tl-table-card">
        <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="card-title">
            <h3 className="fw-bold text-dark mb-1">Penempatan Instruktur Terbaru</h3>
            <p className="text-muted fs-7 mb-0">Ringkasan lokasi dan jadwal tugas instruktur</p>
          </div>
          <span className="badge badge-light-warning d-inline-flex align-items-center gap-2">
            <Clock3 size={14} /> Data contoh
          </span>
        </div>

        <div className="table-responsive">
          <table className="table table-row-bordered table-row-dashed align-middle mb-0" style={{ minWidth: 750 }}>
            <thead>
              <tr>
                <th>Nama Instruktur</th>
                <th>Program</th>
                <th>Lokasi Pelatihan</th>
                <th>Jadwal</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {penempatan.map((item) => (
                <tr key={item.nama}>
                  <td className="fw-semibold text-dark">{item.nama}</td>
                  <td className="text-gray-700">{item.program}</td>
                  <td className="text-gray-700">{item.lokasi}</td>
                  <td className="text-gray-700">{item.jadwal}</td>
                  <td>
                    <span className={`badge ${item.status === "Ditempatkan" ? "badge-light-success" : "badge-light-warning"}`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="tl-info-panel p-4 p-md-5">
        <div className="d-flex align-items-start gap-3">
          <span className="tl-soft-icon tl-icon-mixed"><ArrowUpRight size={21} /></span>
          <div>
            <h3 className="fw-bold text-dark mb-1">Tugas Utama Team Leader</h3>
            <p className="text-gray-700 fs-7 lh-lg mb-0">
              Kelola data instruktur melalui Master Manajemen Tim BLC, kelola lokasi melalui Master Manajemen Lokasi BLC, kemudian tentukan penempatan instruktur sesuai kebutuhan pelatihan.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
