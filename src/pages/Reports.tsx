import React, { useState, useEffect, useCallback } from 'react';
import { attendanceService } from '../services/attendanceService';
import { classService } from '../services/classService';
import { Attendance, Class } from '../types';
import {
  FileText,
  Calendar,
  Filter,
  Search,
  RefreshCw,
  FileDown,
  Printer,
  XCircle,
  AlertCircle,
  CheckCircle,
  Clock,
  Briefcase,
  TrendingUp,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const ReportsPage: React.FC = () => {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  
  // Filtering & Pagination State
  const [search, setSearch] = useState('');
  const [classId, setClassId] = useState('');
  const [status, setStatus] = useState('');
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30); // Default last 30 days
    return d.toISOString().slice(0, 10);
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalData, setTotalData] = useState(0);

  const [loading, setLoading] = useState(true);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch classes for dropdown filter
  useEffect(() => {
    const fetchClasses = async () => {
      setLoadingClasses(true);
      try {
        const res = await classService.getAll({ limit: 100 });
        if (res.success) {
          setClasses(res.data);
        }
      } catch (err) {
        console.error('Failed to load classes in reports filter:', err);
      } finally {
        setLoadingClasses(false);
      }
    };
    fetchClasses();
  }, []);

  // Fetch report logs with criteria
  const fetchReportLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await attendanceService.getHistory({
        page,
        limit: 20,
        search: search || undefined,
        status: status || undefined,
        class_id: classId || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
      });

      if (res.success) {
        setAttendances(res.data);
        if (res.pagination) {
          setTotalPages(res.pagination.totalPages);
          setTotalData(res.pagination.totalData);
        }
      } else {
        setError(res.message || 'Gagal menyinkronkan data laporan.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Terjadi kesalahan sistem saat mengambil data riwayat.');
    } finally {
      setLoading(false);
    }
  }, [page, search, classId, status, startDate, endDate]);

  useEffect(() => {
    fetchReportLogs();
  }, [fetchReportLogs]);

  // Reset filters
  const handleResetFilters = () => {
    setSearch('');
    setClassId('');
    setStatus('');
    const d = new Date();
    d.setDate(d.getDate() - 30);
    setStartDate(d.toISOString().slice(0, 10));
    setEndDate(new Date().toISOString().slice(0, 10));
    setPage(1);
  };

  // Status mapping helper
  const translateStatus = (s: string) => {
    switch (s) {
      case 'present': return 'Hadir';
      case 'late': return 'Terlambat';
      case 'permission': return 'Izin';
      case 'sick': return 'Sakit';
      case 'absent': return 'Alpa';
      default: return s;
    }
  };

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'present': return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
      case 'late': return 'bg-amber-50 text-amber-600 border border-amber-100';
      case 'permission': return 'bg-indigo-50 text-indigo-600 border border-indigo-100';
      case 'sick': return 'bg-blue-50 text-blue-600 border border-blue-100';
      case 'absent': return 'bg-rose-50 text-rose-600 border border-rose-100';
      default: return 'bg-slate-50 text-slate-500';
    }
  };

  // Stats for the current filtered list
  const presentCount = attendances.filter(a => a.status === 'present').length;
  const lateCount = attendances.filter(a => a.status === 'late').length;
  const leaveCount = attendances.filter(a => a.status === 'permission' || a.status === 'sick').length;
  const absentCount = attendances.filter(a => a.status === 'absent').length;

  // -- EXPORT EXCEL HANDLER --
  const handleExportExcel = async () => {
    if (attendances.length === 0) return;
    setLoading(true);

    try {
      // Fetch all historical logs without pagination bounds for a complete report
      const allRes = await attendanceService.getHistory({
        limit: 1000,
        search: search || undefined,
        status: status || undefined,
        class_id: classId || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
      });

      const reportRecords = allRes.success ? allRes.data : attendances;

      const excelRows = reportRecords.map((item, idx) => ({
        'No': idx + 1,
        'Tanggal': item.date,
        'Nama Siswa': item.student_name,
        'Kelas': item.class_name,
        'Jam Masuk': item.check_in || '-',
        'Jam Keluar': item.check_out || '-',
        'Status Kehadiran': translateStatus(item.status),
        'Metode': item.verification_method.toUpperCase(),
        'Catatan Keterangan': item.notes || '-'
      }));

      const worksheet = XLSX.utils.json_to_sheet(excelRows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Kehadiran");

      // Auto fit columns
      const maxNameLen = excelRows.reduce((acc, row) => Math.max(acc, row['Nama Siswa'].length), 10);
      worksheet['!cols'] = [
        { wch: 5 },
        { wch: 14 },
        { wch: maxNameLen + 4 },
        { wch: 10 },
        { wch: 12 },
        { wch: 12 },
        { wch: 16 },
        { wch: 10 },
        { wch: 25 },
      ];

      XLSX.writeFile(workbook, `Laporan_Presensi_Sekolah_${startDate}_to_${endDate}.xlsx`);
    } catch (err) {
      console.error('Failed to export Excel:', err);
    } finally {
      setLoading(false);
    }
  };

  // -- EXPORT PDF HANDLER --
  const handleExportPDF = async () => {
    if (attendances.length === 0) return;
    setLoading(true);

    try {
      // Fetch up to 1000 entries for the PDF report
      const allRes = await attendanceService.getHistory({
        limit: 1000,
        search: search || undefined,
        status: status || undefined,
        class_id: classId || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
      });

      const reportRecords = allRes.success ? allRes.data : attendances;

      const doc = new jsPDF('p', 'mm', 'a4');
      const schoolName = localStorage.getItem('iot_attendance_system_settings') 
        ? JSON.parse(localStorage.getItem('iot_attendance_system_settings')!).school_name 
        : 'SDN NUSANTARA UTAMA';

      // 1. HEADER (Formal Letterhead)
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(14);
      doc.text(`LAPORAN REKAPITULASI PRESENSI SISWA`, 105, 15, { align: 'center' });
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(`${schoolName.toUpperCase()}`, 105, 21, { align: 'center' });
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(`Rentang Analisis: ${startDate} s/d ${endDate}`, 105, 26, { align: 'center' });
      
      // Horizontal separator line
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(15, 30, 195, 30);

      // 2. SUMMARY METRICS SUB-BOX
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
      doc.text('Ringkasan Kehadiran Sesi Laporan:', 15, 37);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Hadir: ${reportRecords.filter(r => r.status === 'present').length} siswa`, 15, 43);
      doc.text(`Terlambat: ${reportRecords.filter(r => r.status === 'late').length} siswa`, 60, 43);
      doc.text(`Sakit/Izin: ${reportRecords.filter(r => r.status === 'sick' || r.status === 'permission').length} siswa`, 110, 43);
      doc.text(`Alpa (Absent): ${reportRecords.filter(r => r.status === 'absent').length} siswa`, 155, 43);

      doc.line(15, 47, 195, 47);

      // 3. MAIN LOGS TABLE USING AUTO-TABLE
      const tableHeaders = [['No', 'Tanggal', 'Nama Siswa', 'Kelas', 'Scan Masuk', 'Scan Keluar', 'Status', 'Metode']];
      const tableRows = reportRecords.map((item, idx) => [
        idx + 1,
        item.date,
        item.student_name,
        item.class_name,
        item.check_in || '-',
        item.check_out || '-',
        translateStatus(item.status),
        item.verification_method.toUpperCase()
      ]);

      autoTable(doc, {
        head: tableHeaders,
        body: tableRows,
        startY: 52,
        theme: 'striped',
        headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255], font: 'Helvetica', fontStyle: 'bold', fontSize: 8 },
        bodyStyles: { font: 'Helvetica', fontSize: 8, textColor: [51, 65, 85] },
        columnStyles: {
          0: { cellWidth: 10, halign: 'center' },
          1: { cellWidth: 22 },
          2: { cellWidth: 50 },
          3: { cellWidth: 18, halign: 'center' },
          4: { cellWidth: 22, halign: 'center' },
          5: { cellWidth: 22, halign: 'center' },
          6: { cellWidth: 24, halign: 'center' },
          7: { cellWidth: 18, halign: 'center' },
        },
        margin: { top: 15, right: 15, bottom: 35, left: 15 },
        didDrawPage: (data) => {
          // Footer
          const pageCount = doc.getNumberOfPages();
          doc.setFont('Helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(150, 150, 150);
          doc.text(`Halaman ${pageCount}`, 195, 287, { align: 'right' });
          doc.text(`Dicetak secara otomatis oleh sistem monitoring RFID pada: ${new Date().toLocaleString('id-ID')}`, 15, 287);
        }
      });

      // 4. SIGNATURE PANEL (Appended to the final page)
      const finalY = (doc as any).lastAutoTable.finalY + 15;
      
      if (finalY < 230) {
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(30, 41, 59);
        doc.text('Mengetahui,', 140, finalY);
        doc.text('Kepala Sekolah', 140, finalY + 5);
        doc.line(140, finalY + 23, 185, finalY + 23);
        doc.setFont('Helvetica', 'bold');
        doc.text(`Administrator Presensi`, 140, finalY + 27);
      }

      doc.save(`Laporan_Presensi_Sekolah_${startDate}_to_${endDate}.pdf`);
    } catch (err) {
      console.error('Failed to export PDF:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner Card */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full text-xs font-semibold w-max">
            <FileText className="w-3.5 h-3.5" />
            <span>Pusat Laporan & Ekspor</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight font-sans">Laporan & Rekap Absensi</h1>
          <p className="text-slate-500 text-sm max-w-xl">
            Saring seluruh log histori absensi, pantau tingkat kehadiran per kelas secara instan, dan ekspor laporan ke format formal PDF atau lembar kerja Excel.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportExcel}
            disabled={attendances.length === 0}
            className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold text-xs px-4 py-3 rounded-2xl transition-all cursor-pointer shadow-md shadow-emerald-600/10"
          >
            <FileDown className="w-4 h-4" />
            <span>Ekspor Excel</span>
          </button>
          
          <button
            onClick={handleExportPDF}
            disabled={attendances.length === 0}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold text-xs px-4 py-3 rounded-2xl transition-all cursor-pointer shadow-md shadow-indigo-600/10"
          >
            <Printer className="w-4 h-4" />
            <span>Unduh PDF</span>
          </button>
        </div>
      </div>

      {/* Filter Bento Panel */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 text-slate-700 pb-2 border-b border-slate-50">
          <Filter className="w-4 h-4 text-slate-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">Parameter Filter Laporan</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search Keyword */}
          <div className="space-y-1.5">
            <label htmlFor="search" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Cari Nama / NIS
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                id="search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Masukkan nama/NIS..."
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-medium placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Class Filter */}
          <div className="space-y-1.5">
            <label htmlFor="classId" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Berdasarkan Kelas
            </label>
            <select
              id="classId"
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-medium focus:outline-none focus:border-indigo-600 focus:bg-white transition-all cursor-pointer"
            >
              <option value="">Semua Kelas</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>{cls.class_name}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="space-y-1.5">
            <label htmlFor="status" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Status Presensi
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-medium focus:outline-none focus:border-indigo-600 focus:bg-white transition-all cursor-pointer"
            >
              <option value="">Semua Status</option>
              <option value="present">Hadir</option>
              <option value="late">Terlambat</option>
              <option value="permission">Izin</option>
              <option value="sick">Sakit</option>
              <option value="absent">Mangkir (Alpa)</option>
            </select>
          </div>

          {/* Start Date */}
          <div className="space-y-1.5">
            <label htmlFor="startDate" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Dari Tanggal
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Calendar className="w-3.5 h-3.5" />
              </span>
              <input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-medium focus:outline-none focus:border-indigo-600 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* End Date */}
          <div className="space-y-1.5">
            <label htmlFor="endDate" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Hingga Tanggal
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Calendar className="w-3.5 h-3.5" />
              </span>
              <input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-medium focus:outline-none focus:border-indigo-600 focus:bg-white transition-all"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleResetFilters}
            className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer"
          >
            <XCircle className="w-4 h-4" />
            <span>Hapus Pencarian</span>
          </button>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hadir Tepat</p>
            <h3 className="text-lg font-extrabold text-slate-800 mt-0.5">{presentCount} <span className="text-xs text-slate-400 font-normal">Siswa</span></h3>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <Clock className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Terlambat</p>
            <h3 className="text-lg font-extrabold text-slate-800 mt-0.5">{lateCount} <span className="text-xs text-slate-400 font-normal">Siswa</span></h3>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Izin / Sakit</p>
            <h3 className="text-lg font-extrabold text-slate-800 mt-0.5">{leaveCount} <span className="text-xs text-slate-400 font-normal">Siswa</span></h3>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl">
            <TrendingUp className="w-5 h-5 rotate-180" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mangkir (Alpa)</p>
            <h3 className="text-lg font-extrabold text-slate-800 mt-0.5">{absentCount} <span className="text-xs text-slate-400 font-normal">Siswa</span></h3>
          </div>
        </div>
      </div>

      {/* Main Table Panel */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-50 pb-4">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Hasil Pencarian ({totalData} Rekaman)</h2>
        </div>

        {loading ? (
          <div className="py-24 text-center">
            <span className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></span>
            <p className="text-slate-400 text-xs font-semibold mt-3">Mengompilasi data presensi...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center max-w-md mx-auto space-y-3">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <h3 className="font-bold text-slate-800 text-sm">Gagal Mengambil Riwayat</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{error}</p>
          </div>
        ) : attendances.length === 0 ? (
          <div className="py-24 text-center max-w-xs mx-auto space-y-3">
            <FileText className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-bold text-slate-800 text-sm">Laporan Tidak Ditemukan</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tidak ada data absensi untuk parameter saringan Anda saat ini.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tanggal</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Siswa</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kelas</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Scan Masuk</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Scan Keluar</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Metode</th>
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attendances.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/30 transition-colors">
                      <td className="py-3 px-4 text-xs font-semibold text-slate-600">
                        {row.date}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-xs text-slate-800">{row.student_name}</div>
                        <div className="text-[10px] text-slate-400 font-semibold mt-0.5">NIS: {row.student_id}</div>
                      </td>
                      <td className="py-3 px-4 text-xs font-bold text-slate-600">
                        {row.class_name}
                      </td>
                      <td className="py-3 px-4 text-xs font-mono font-bold text-slate-700">
                        {row.check_in || '-'}
                      </td>
                      <td className="py-3 px-4 text-xs font-mono font-bold text-slate-700">
                        {row.check_out || '-'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${getStatusColor(row.status)}`}>
                          {translateStatus(row.status)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase">
                        {row.verification_method}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-400 font-medium">
                        {row.notes || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <p className="text-[11px] text-slate-400 font-semibold">
                  Menampilkan <span className="font-bold text-slate-600">{attendances.length}</span> dari <span className="font-bold text-slate-600">{totalData}</span> baris
                </p>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1.5 border border-slate-200 text-xs font-bold text-slate-500 hover:text-slate-800 rounded-xl disabled:opacity-30 transition-colors cursor-pointer"
                  >
                    Sebelumnya
                  </button>
                  <span className="text-xs font-bold text-slate-600 px-3">
                    {page} / {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-3 py-1.5 border border-slate-200 text-xs font-bold text-slate-500 hover:text-slate-800 rounded-xl disabled:opacity-30 transition-colors cursor-pointer"
                  >
                    Selanjutnya
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
