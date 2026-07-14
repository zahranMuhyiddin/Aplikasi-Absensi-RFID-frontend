import React, { useState, useEffect } from 'react';
import { useAttendance } from '../hooks/useAttendance';
import { classService } from '../services/classService';
import { attendanceService } from '../services/attendanceService';
import { Class, Attendance } from '../types';
import {
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Search,
  Filter,
  Sparkles,
  Info,
  X,
  BookOpen,
  Eye,
  CheckSquare,
  FileSpreadsheet,
} from 'lucide-react';

export const AttendancePage: React.FC = () => {
  const {
    todayAttendance,
    historyAttendance,
    todayPagination,
    historyPagination,
    loading,
    error,

    // Today States
    todaySearch,
    setTodaySearch,
    todayClassId,
    setTodayClassId,
    todayStatus,
    setTodayStatus,
    todayPage,
    setTodayPage,

    // History States
    historySearch,
    setHistorySearch,
    historyClassId,
    setHistoryClassId,
    historyStatus,
    setHistoryStatus,
    historyStartDate,
    setHistoryStartDate,
    historyEndDate,
    setHistoryEndDate,
    historyPage,
    setHistoryPage,
  } = useAttendance();

  const [activeTab, setActiveTab] = useState<'today' | 'history'>('today');
  const [classes, setClasses] = useState<Class[]>([]);
  
  // Detail Modal State
  const [selectedLog, setSelectedLog] = useState<Attendance | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Load Classes for Filters
  useEffect(() => {
    const loadClasses = async () => {
      try {
        const res = await classService.getAll();
        if (res.success) {
          setClasses(res.data);
        }
      } catch (err) {
        console.error('Failed to load classes for filter dropdown:', err);
      }
    };
    loadClasses();
  }, []);

  const openLogDetail = async (id: number) => {
    setDetailLoading(true);
    setDetailError(null);
    setSelectedLog(null);
    try {
      const res = await attendanceService.getById(id);
      if (res.success) {
        setSelectedLog(res.data);
      } else {
        setDetailError(res.message || 'Gagal memuat rincian kehadiran.');
      }
    } catch (err: any) {
      setDetailError(err.message || 'Terjadi kesalahan saat memproses detail.');
    } finally {
      setDetailLoading(false);
    }
  };

  const getStatusBadge = (status: Attendance['status']) => {
    const config = {
      present: { text: 'Hadir', bg: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
      late: { text: 'Terlambat', bg: 'bg-amber-50 text-amber-600 border-amber-100' },
      permission: { text: 'Izin', bg: 'bg-sky-50 text-sky-600 border-sky-100' },
      sick: { text: 'Sakit', bg: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
      absent: { text: 'Alpa / Absen', bg: 'bg-rose-50 text-rose-600 border-rose-100' },
    };
    const item = config[status] || { text: status, bg: 'bg-slate-50 text-slate-400 border-slate-200' };
    return (
      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${item.bg}`}>
        {item.text}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Banner Card */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-teal-600 bg-teal-50 px-2.5 py-1 rounded-full text-xs font-semibold w-max">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sistem Absensi Realtime</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">Presensi & Kehadiran</h1>
          <p className="text-slate-500 text-sm max-w-xl">
            Sistem rekam kehadiran otomatis berbasis scan RFID secara realtime. Lihat rekap, monitoring keterlambatan, dan riwayat presensi.
          </p>
        </div>
      </div>

      {/* Tab Selectors */}
      <div className="border-b border-slate-100 flex items-center space-x-6">
        <button
          onClick={() => setActiveTab('today')}
          className={`pb-4 text-xs font-bold transition-all relative cursor-pointer ${
            activeTab === 'today' ? 'text-teal-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span>Kehadiran Hari Ini</span>
          {activeTab === 'today' && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-teal-600 rounded-full"></span>}
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`pb-4 text-xs font-bold transition-all relative cursor-pointer ${
            activeTab === 'history' ? 'text-teal-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span>Arsip Riwayat Kehadiran</span>
          {activeTab === 'history' && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-teal-600 rounded-full"></span>}
        </button>
      </div>

      {/* Search and Filters */}
      {activeTab === 'today' ? (
        <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 max-w-md w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Cari Nama Siswa atau NIS..."
              value={todaySearch}
              onChange={(e) => setTodaySearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-teal-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <select
              value={todayClassId}
              onChange={(e) => setTodayClassId(e.target.value)}
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-teal-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all flex-1 md:flex-initial"
            >
              <option value="">Semua Kelas</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.class_name}
                </option>
              ))}
            </select>

            <select
              value={todayStatus}
              onChange={(e) => setTodayStatus(e.target.value)}
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-teal-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all flex-1 md:flex-initial"
            >
              <option value="">Semua Status</option>
              <option value="present">Hadir</option>
              <option value="late">Terlambat</option>
              <option value="permission">Izin</option>
              <option value="sick">Sakit</option>
              <option value="absent">Absen</option>
            </select>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 max-w-md w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Cari Nama Siswa atau NIS..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-teal-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <select
                value={historyClassId}
                onChange={(e) => setHistoryClassId(e.target.value)}
                className="px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-teal-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all"
              >
                <option value="">Semua Kelas</option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.class_name}
                  </option>
                ))}
              </select>

              <select
                value={historyStatus}
                onChange={(e) => setHistoryStatus(e.target.value)}
                className="px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-teal-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all"
              >
                <option value="">Semua Status</option>
                <option value="present">Hadir</option>
                <option value="late">Terlambat</option>
                <option value="permission">Izin</option>
                <option value="sick">Sakit</option>
                <option value="absent">Absen</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 border-t border-slate-50 pt-4">
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mulai</span>
              <input
                type="date"
                value={historyStartDate}
                onChange={(e) => setHistoryStartDate(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 focus:border-teal-500 rounded-xl text-xs font-bold text-slate-600 outline-none transition-all"
              />
            </div>
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Selesai</span>
              <input
                type="date"
                value={historyEndDate}
                onChange={(e) => setHistoryEndDate(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 focus:border-teal-500 rounded-xl text-xs font-bold text-slate-600 outline-none transition-all"
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Table List */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-24 text-center">
            <span className="inline-block w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></span>
            <p className="text-slate-400 text-xs font-semibold mt-3">Sinkronisasi log scan realtime...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center max-w-md mx-auto space-y-3">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <h3 className="font-bold text-slate-800 text-sm">Sinkronisasi Absensi Terganggu</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{error}</p>
          </div>
        ) : (activeTab === 'today' ? todayAttendance : historyAttendance).length === 0 ? (
          <div className="py-24 text-center max-w-sm mx-auto space-y-4">
            <CheckSquare className="w-12 h-12 text-slate-300 mx-auto" />
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Tidak Ada Rekaman Absensi</h3>
              <p className="text-xs text-slate-500 leading-relaxed mt-1">
                {activeTab === 'today'
                  ? 'Belum ada siswa yang melakukan scan RFID hari ini.'
                  : 'Arsip riwayat kosong dengan filter pencarian tersebut.'}
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Siswa</th>
                    <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kelas</th>
                    <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tanggal</th>
                    <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Scan Masuk</th>
                    <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Scan Keluar</th>
                    <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                    <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Rincian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(activeTab === 'today' ? todayAttendance : historyAttendance).map((att) => (
                    <tr key={att.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="py-4 px-6">
                        <p className="text-xs font-bold text-slate-800 group-hover:text-teal-600 transition-colors">
                          {att.student_name}
                        </p>
                      </td>
                      <td className="py-4 px-6 text-xs font-semibold text-slate-500">
                        {att.class_name}
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-400">
                        {new Date(att.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="py-4 px-6 text-xs font-semibold text-slate-600">
                        {att.check_in ? (
                          <span className="flex items-center space-x-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{att.check_in}</span>
                          </span>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-xs font-semibold text-slate-600">
                        {att.check_out ? (
                          <span className="flex items-center space-x-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{att.check_out}</span>
                          </span>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        {getStatusBadge(att.status)}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => openLogDetail(att.id)}
                          className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-teal-600 rounded-lg transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {((activeTab === 'today' ? todayPagination : historyPagination).totalPages > 1) && (
              <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-400">
                <span>
                  Halaman {activeTab === 'today' ? todayPagination.page : historyPagination.page} dari{' '}
                  {activeTab === 'today' ? todayPagination.totalPages : historyPagination.totalPages} ({' '}
                  {activeTab === 'today' ? todayPagination.totalData : historyPagination.totalData} data )
                </span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      if (activeTab === 'today') {
                        setTodayPage((p) => Math.max(1, p - 1));
                      } else {
                        setHistoryPage((p) => Math.max(1, p - 1));
                      }
                    }}
                    disabled={(activeTab === 'today' ? todayPage : historyPage) === 1}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50 text-slate-500 font-bold cursor-pointer"
                  >
                    Sebelumnya
                  </button>
                  <button
                    onClick={() => {
                      if (activeTab === 'today') {
                        setTodayPage((p) => Math.min(todayPagination.totalPages, p + 1));
                      } else {
                        setHistoryPage((p) => Math.min(historyPagination.totalPages, p + 1));
                      }
                    }}
                    disabled={
                      (activeTab === 'today' ? todayPage : historyPage) ===
                      (activeTab === 'today' ? todayPagination.totalPages : historyPagination.totalPages)
                    }
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50 text-slate-500 font-bold cursor-pointer"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* DETAILED VERIFICATION INFO MODAL */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-150 rounded-3xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 tracking-tight text-sm uppercase">
                Rincian Riwayat Presensi
              </h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-teal-50 rounded-full text-teal-600">
                  <CheckSquare className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Identitas Siswa</p>
                  <h4 className="text-sm font-bold text-slate-800">{selectedLog.student_name}</h4>
                  <p className="text-xs font-semibold text-slate-500">Kelas: {selectedLog.class_name}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-b border-slate-100 py-4">
                <div className="space-y-1">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Tanggal Presensi</p>
                  <p className="text-xs font-bold text-slate-700">
                    {new Date(selectedLog.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Status Kehadiran</p>
                  <div>{getStatusBadge(selectedLog.status)}</div>
                </div>

                <div className="space-y-1">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Scan Masuk (Check In)</p>
                  <p className="text-xs font-bold text-slate-700">{selectedLog.check_in || 'Belum Rekam'}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Scan Keluar (Check Out)</p>
                  <p className="text-xs font-bold text-slate-700">{selectedLog.check_out || 'Belum Rekam'}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Metode Verifikasi</p>
                  <span className="inline-flex px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold uppercase">
                    {selectedLog.verification_method || 'RFID'}
                  </span>
                </div>

                <div className="space-y-1">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Catatan Khusus</p>
                  <p className="text-xs font-bold text-slate-700">{selectedLog.notes || 'Tidak Ada Catatan'}</p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-2xl transition-colors shadow-sm cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
