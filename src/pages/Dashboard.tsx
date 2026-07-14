import React from 'react';
import { useDashboard } from '../hooks/useDashboard';
import { useAuth } from '../contexts/AuthContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  Users,
  GraduationCap,
  CheckCircle2,
  Clock,
  UserX,
  Cpu,
  RefreshCw,
  Bell,
  Calendar,
  Sparkles,
  Search,
  Wifi,
  WifiOff,
  Radio,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const {
    summary,
    statistics,
    chartData,
    recentAttendance,
    deviceStatus,
    loading,
    error,
    chartType,
    setChartType,
    refetch,
  } = useDashboard();

  const todayStr = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'present':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase">
            Hadir
          </span>
        );
      case 'late':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100 uppercase">
            Terlambat
          </span>
        );
      case 'permission':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100 uppercase">
            Izin
          </span>
        );
      case 'sick':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-600 border border-purple-100 uppercase">
            Sakit
          </span>
        );
      case 'absent':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-100 uppercase">
            Alpa
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-50 text-slate-600 border border-slate-100 uppercase">
            {status}
          </span>
        );
    }
  };

  const getDeviceStatusBadge = (status: string) => {
    switch (status) {
      case 'online':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-150 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Online</span>
          </span>
        );
      case 'offline':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-150 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            <span>Offline</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-150 uppercase">
            <span>Maintenance</span>
          </span>
        );
    }
  };

  if (loading && !summary) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner label="Memuat dashboard realtime..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full text-xs font-semibold w-max">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sistem Absensi IoT Realtime</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
            Halo, {user?.full_name || 'Pengguna'}!
          </h1>
          <p className="text-slate-500 text-sm max-w-xl">
            Pantau statistik kehadiran siswa, status perangkat ESP32, dan rekapitulasi data absensi harian secara otomatis di sini.
          </p>
        </div>

        {/* Date & Refetch Panel */}
        <div className="flex items-center space-x-3.5 bg-slate-50 border border-slate-150 p-4 rounded-2xl w-max self-start md:self-auto shadow-xs">
          <Calendar className="w-5 h-5 text-indigo-600" />
          <div className="mr-4">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Tanggal Hari Ini</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-700">{todayStr}</p>
          </div>
          <button
            onClick={refetch}
            title="Refresh Manual"
            className="p-2 bg-white hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 rounded-xl text-slate-500 transition-all cursor-pointer shadow-xs active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start space-x-3 text-xs text-rose-600">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500" />
          <div>
            <p className="font-bold">Gagal Menyinkronkan Data Realtime</p>
            <p className="mt-1 leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* Numerical Metrics Cards Grid */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {/* Card 1: Students */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-3 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Siswa</span>
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl group-hover:scale-105 transition-transform">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 tracking-tight">{summary.students}</p>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">Siswa Terdaftar</p>
            </div>
          </div>

          {/* Card 2: Teachers */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-3 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Guru</span>
              <div className="p-2 bg-sky-50 text-sky-600 rounded-xl group-hover:scale-105 transition-transform">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 tracking-tight">{summary.teachers}</p>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">Guru & Staf</p>
            </div>
          </div>

          {/* Card 3: Today's Attendance */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-3 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hadir Hari Ini</span>
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-105 transition-transform">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 tracking-tight">{summary.todayAttendance}</p>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">Sudah Scan Masuk</p>
            </div>
          </div>

          {/* Card 4: Late Today */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-3 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Terlambat</span>
              <div className="p-2 bg-amber-50 text-amber-600 rounded-xl group-hover:scale-105 transition-transform">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 tracking-tight">{summary.todayLate}</p>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">Toleransi Lewat</p>
            </div>
          </div>

          {/* Card 5: Absent Today */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-3 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Alpa/Belum Masuk</span>
              <div className="p-2 bg-rose-50 text-rose-600 rounded-xl group-hover:scale-105 transition-transform">
                <UserX className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 tracking-tight">{summary.todayAbsent}</p>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">Tanpa Keterangan</p>
            </div>
          </div>

          {/* Card 6: Readers Status */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-3 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Reader IoT</span>
              <div className="p-2 bg-slate-50 text-slate-600 rounded-xl group-hover:scale-105 transition-transform">
                <Cpu className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 tracking-tight">
                {summary.onlineReaders} <span className="text-xs text-slate-400 font-medium">/ {summary.onlineReaders + summary.offlineReaders}</span>
              </p>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">Perangkat Online</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Section Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Chart & Realtime Scan Log */}
        <div className="lg:col-span-2 space-y-6">
          {/* Attendance Chart Panel */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h3 className="font-bold text-slate-800 text-sm tracking-tight">Grafik Statistik Absensi</h3>
                <p className="text-xs text-slate-400">Pola statistik pemindaian absensi RFID</p>
              </div>

              {/* Chart Filter Selector */}
              <div className="flex items-center bg-slate-50 border border-slate-200 p-1 rounded-xl">
                {(['daily', 'weekly', 'monthly', 'semester'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setChartType(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                      chartType === type
                        ? 'bg-white text-indigo-600 shadow-xs'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    {type === 'daily' ? 'Hari Ini' : type === 'weekly' ? 'Mingguan' : type === 'monthly' ? 'Bulanan' : 'Semester'}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Visual Bar Chart */}
            <div className="pt-4 h-64 flex items-end justify-between space-x-3 select-none">
              {chartData.length > 0 ? (
                chartData.map((item, index) => {
                  const maxAttendance = Math.max(...chartData.map((d) => d.attendance), 10);
                  const percentage = (item.attendance / maxAttendance) * 100;

                  return (
                    <div key={index} className="flex-1 flex flex-col items-center group h-full justify-end">
                      {/* Bar Container */}
                      <div className="relative w-full h-full flex flex-col justify-end">
                        {/* Tooltip on hover */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-all whitespace-nowrap z-10 shadow-md">
                          {item.attendance} Siswa
                        </div>

                        {/* Bar Pillar */}
                        <div
                          style={{ height: `${percentage}%` }}
                          className="w-full bg-indigo-600/10 hover:bg-indigo-600 rounded-lg group-hover:shadow-lg group-hover:shadow-indigo-600/10 transition-all duration-300 relative overflow-hidden"
                        >
                          <div className="absolute inset-x-0 bottom-0 bg-indigo-600 h-1.5 rounded-b-lg"></div>
                        </div>
                      </div>

                      {/* Label */}
                      <span className="text-[10px] font-bold text-slate-400 mt-3 group-hover:text-slate-700 truncate w-full text-center max-w-[50px]">
                        {item.label}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-2xl">
                  <p className="text-xs text-slate-400 font-semibold">Tidak ada data statistik absensi untuk periode ini.</p>
                </div>
              )}
            </div>
          </div>

          {/* Live Recent Scans Log */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm tracking-tight">Log Pemindaian Terbaru (Live Attendance)</h3>
              <p className="text-xs text-slate-400">Log sinkronisasi realtime pembacaan kartu RFID fisik</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Siswa</th>
                    <th className="pb-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kelas</th>
                    <th className="pb-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Waktu Scan</th>
                    <th className="pb-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status Kehadiran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentAttendance.length > 0 ? (
                    recentAttendance.map((item, index) => (
                      <tr key={index} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="py-3.5 pr-4">
                          <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{item.name}</p>
                        </td>
                        <td className="py-3.5 pr-4 text-xs font-semibold text-slate-500">{item.class}</td>
                        <td className="py-3.5 pr-4 text-xs font-mono text-slate-400">{item.time}</td>
                        <td className="py-3.5">{getStatusBadge(item.status)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-xs text-slate-400 font-semibold">
                        Belum ada pemindaian RFID masuk hari ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right column: Monitoring status & statistics distribution */}
        <div className="space-y-6">
          {/* Metrics Distribution Card */}
          {statistics && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5">
              <div>
                <h3 className="font-bold text-slate-800 text-sm tracking-tight">Distribusi Kehadiran Hari Ini</h3>
                <p className="text-xs text-slate-400">Rasio kumulatif kehadiran siswa</p>
              </div>

              {/* Attendance Ratio Bar list */}
              <div className="space-y-3.5">
                {/* Present Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500">Hadir Tepat Waktu</span>
                    <span className="font-bold text-slate-700">{statistics.present} Siswa</span>
                  </div>
                  <div className="h-2 bg-emerald-50 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${(statistics.present / Math.max(summary?.students || 1, 1)) * 100}%` }}
                      className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    ></div>
                  </div>
                </div>

                {/* Late Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500">Terlambat Masuk</span>
                    <span className="font-bold text-slate-700">{statistics.late} Siswa</span>
                  </div>
                  <div className="h-2 bg-amber-50 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${(statistics.late / Math.max(summary?.students || 1, 1)) * 100}%` }}
                      className="h-full bg-amber-500 rounded-full transition-all duration-500"
                    ></div>
                  </div>
                </div>

                {/* Permission Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500">Izin Sekolah</span>
                    <span className="font-bold text-slate-700">{statistics.permission} Siswa</span>
                  </div>
                  <div className="h-2 bg-indigo-50 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${(statistics.permission / Math.max(summary?.students || 1, 1)) * 100}%` }}
                      className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                    ></div>
                  </div>
                </div>

                {/* Sick Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500">Sakit</span>
                    <span className="font-bold text-slate-700">{statistics.sick} Siswa</span>
                  </div>
                  <div className="h-2 bg-purple-50 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${(statistics.sick / Math.max(summary?.students || 1, 1)) * 100}%` }}
                      className="h-full bg-purple-500 rounded-full transition-all duration-500"
                    ></div>
                  </div>
                </div>

                {/* Absent Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500">Alpa</span>
                    <span className="font-bold text-slate-700">{statistics.absent} Siswa</span>
                  </div>
                  <div className="h-2 bg-rose-50 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${(statistics.absent / Math.max(summary?.students || 1, 1)) * 100}%` }}
                      className="h-full bg-rose-500 rounded-full transition-all duration-500"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Reader IoT Device Status Monitoring */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm tracking-tight">Status Reader IoT (ESP32)</h3>
              <p className="text-xs text-slate-400">Monitoring konektivitas hardware absensi</p>
            </div>

            <div className="space-y-3">
              {deviceStatus.length > 0 ? (
                deviceStatus.map((device, index) => (
                  <div key={index} className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/50 rounded-2xl border border-slate-150 transition-colors">
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className={`p-2.5 rounded-xl ${device.status === 'online' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                        <Radio className="w-4 h-4 animate-pulse" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">{device.device}</p>
                        <p className="text-[10px] text-slate-400 font-semibold truncate mt-0.5">
                          Heartbeat: {device.lastHeartbeat ? new Date(device.lastHeartbeat).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-'}
                        </p>
                      </div>
                    </div>
                    <div>{getDeviceStatusBadge(device.status)}</div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-xs text-slate-400 font-semibold border border-dashed border-slate-200 rounded-2xl">
                  Tidak ada perangkat reader terdaftar.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
