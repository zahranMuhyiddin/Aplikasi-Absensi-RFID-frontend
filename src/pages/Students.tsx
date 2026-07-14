import React, { useState, useEffect } from 'react';
import { useStudents } from '../hooks/useStudents';
import { classService } from '../services/classService';
import { Class } from '../types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  X,
  User,
  MapPin,
  Calendar as CalendarIcon,
  BookOpen,
  Sparkles,
} from 'lucide-react';

const studentSchema = z.object({
  nis: z.string().min(3, 'NIS minimal 3 karakter').max(20, 'NIS maksimal 20 karakter'),
  full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter'),
  gender: z.enum(['L', 'P']),
  birth_date: z.string().min(1, 'Tanggal lahir wajib diisi'),
  class_id: z.string().min(1, 'Pilih kelas'),
  address: z.string().min(5, 'Alamat minimal 5 karakter'),
});

type StudentFormInputs = z.infer<typeof studentSchema>;

export const StudentsPage: React.FC = () => {
  const {
    students,
    loading,
    error,
    page,
    setPage,
    totalPages,
    totalData,
    search,
    setSearch,
    classFilter,
    setClassFilter,
    statusFilter,
    setStatusFilter,
    createStudent,
    updateStudent,
    deleteStudent,
  } = useStudents();

  // For populating the select class dropdown
  const [classList, setClassList] = useState<Class[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null); // for edit/detail
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'detail'>('create');
  const [apiError, setApiError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Load classes list for dropdown
  useEffect(() => {
    classService.getAll().then((res) => {
      if (res.success) {
        setClassList(res.data);
      }
    });
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<StudentFormInputs>({
    resolver: zodResolver(studentSchema),
  });

  const openCreateModal = () => {
    setModalMode('create');
    setSelectedStudent(null);
    setApiError(null);
    reset({
      nis: '',
      full_name: '',
      gender: 'L',
      birth_date: '',
      class_id: '',
      address: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (student: any) => {
    setModalMode('edit');
    setSelectedStudent(student);
    setApiError(null);
    reset({
      nis: student.nis,
      full_name: student.full_name,
      gender: student.gender,
      birth_date: student.birth_date ? student.birth_date.substring(0, 10) : '',
      class_id: student.class_id ? student.class_id.toString() : '',
      address: student.address || '',
    });
    setModalOpen(true);
  };

  const openDetailModal = (student: any) => {
    setModalMode('detail');
    setSelectedStudent(student);
    setModalOpen(true);
  };

  const onSubmit = async (data: StudentFormInputs) => {
    setActionLoading(true);
    setApiError(null);
    try {
      const payload = {
        ...data,
        class_id: parseInt(data.class_id, 10),
      };
      if (modalMode === 'create') {
        await createStudent(payload);
      } else if (modalMode === 'edit' && selectedStudent) {
        await updateStudent(selectedStudent.id, payload);
      }
      setModalOpen(false);
    } catch (err: any) {
      setApiError(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus siswa "${name}"?`)) {
      setActionLoading(true);
      try {
        await deleteStudent(id);
      } catch (err: any) {
        alert(err.message || 'Gagal menghapus siswa');
      } finally {
        setActionLoading(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full text-xs font-semibold w-max">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Master Data Akademik</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">Portal Manajemen Siswa</h1>
          <p className="text-slate-500 text-sm max-w-xl">
            Kelola data registrasi siswa terdaftar, riwayat NIS, penempatan kelas, beserta nomor identifikasi RFID absensi secara praktis.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs px-5 py-3 rounded-2xl transition-all cursor-pointer shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Siswa</span>
        </button>
      </div>

      {/* Filters and Search Panel */}
      <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama atau NIS..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center flex-wrap gap-3">
          {/* Class Filter */}
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-3 py-1.5">
            <BookOpen className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-600 border-none outline-none cursor-pointer"
            >
              <option value="">Semua Kelas</option>
              {classList.map((c) => (
                <option key={c.id} value={c.id.toString()}>
                  {c.class_name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-3 py-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-600 border-none outline-none cursor-pointer"
            >
              <option value="">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="inactive">Tidak Aktif</option>
              <option value="graduated">Lulus</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table & Data Container */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-24 text-center">
            <span className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></span>
            <p className="text-slate-400 text-xs font-semibold mt-3">Menghubungkan ke server database...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center max-w-md mx-auto space-y-3">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <h3 className="font-bold text-slate-800 text-sm">Gagal Menyinkronkan Data</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{error}</p>
          </div>
        ) : students.length === 0 ? (
          <div className="py-24 text-center max-w-sm mx-auto space-y-4">
            <User className="w-12 h-12 text-slate-300 mx-auto" />
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Tidak Ada Data Siswa</h3>
              <p className="text-xs text-slate-500 leading-relaxed mt-1">
                Data siswa tidak ditemukan untuk pencarian atau filter yang ditentukan.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">NIS</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Lengkap</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">L/P</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kelas</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kartu RFID</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="py-4 px-6 text-xs font-mono font-semibold text-slate-500">{student.nis}</td>
                    <td className="py-4 px-6">
                      <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                        {student.full_name}
                      </p>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-extrabold ${student.gender === 'L' ? 'bg-sky-50 text-sky-600' : 'bg-pink-50 text-pink-600'}`}>
                        {student.gender}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-xs font-semibold text-slate-500">{student.class_name || 'Belum Ditentukan'}</td>
                    <td className="py-4 px-6">
                      {student.rfid_uid ? (
                        <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-semibold">
                          {student.rfid_uid}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider italic">
                          Belum Ditautkan
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        student.status === 'active'
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          : student.status === 'inactive'
                          ? 'bg-rose-50 text-rose-600 border border-rose-100'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {student.status === 'active' ? 'Aktif' : student.status === 'inactive' ? 'Tidak Aktif' : 'Lulus'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => openDetailModal(student)}
                        title="Detail"
                        className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => openEditModal(student)}
                        title="Edit"
                        className="p-1.5 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(student.id, student.full_name)}
                        title="Hapus"
                        className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Panel */}
        {students.length > 0 && !loading && (
          <div className="bg-slate-50/50 border-t border-slate-100 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase text-center sm:text-left">
              Menampilkan {students.length} dari {totalData} Siswa terdaftar
            </p>
            <div className="flex items-center justify-center space-x-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="p-2 bg-white hover:bg-slate-100 disabled:opacity-50 border border-slate-200 rounded-xl text-slate-600 transition-colors disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-slate-700 px-3">
                Halaman {page} dari {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="p-2 bg-white hover:bg-slate-100 disabled:opacity-50 border border-slate-200 rounded-xl text-slate-600 transition-colors disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Modal overlay (Create / Edit / Detail) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-150 rounded-3xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 tracking-tight text-sm uppercase">
                {modalMode === 'create' && 'Registrasi Siswa Baru'}
                {modalMode === 'edit' && 'Perbarui Data Siswa'}
                {modalMode === 'detail' && 'Detail Biodata Siswa'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Content */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {apiError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-start space-x-2 text-[11px] text-rose-600 leading-relaxed font-semibold">
                  <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                  <span>{apiError}</span>
                </div>
              )}

              {modalMode === 'detail' && selectedStudent ? (
                <div className="space-y-4">
                  {/* Avatar section */}
                  <div className="flex items-center space-x-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-full">
                      <User className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm leading-tight">{selectedStudent.full_name}</h4>
                      <p className="text-xs text-slate-500 font-semibold mt-0.5">NIS: {selectedStudent.nis}</p>
                    </div>
                  </div>

                  {/* Fields list */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3.5 bg-slate-50/50 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Jenis Kelamin</p>
                      <p className="text-xs font-semibold text-slate-700 mt-1">
                        {selectedStudent.gender === 'L' ? 'Laki-laki (L)' : 'Perempuan (P)'}
                      </p>
                    </div>

                    <div className="p-3.5 bg-slate-50/50 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Kelas</p>
                      <p className="text-xs font-semibold text-slate-700 mt-1">{selectedStudent.class_name || '-'}</p>
                    </div>

                    <div className="p-3.5 bg-slate-50/50 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Tanggal Lahir</p>
                      <p className="text-xs font-mono font-semibold text-slate-700 mt-1">
                        {selectedStudent.birth_date ? new Date(selectedStudent.birth_date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'}
                      </p>
                    </div>

                    <div className="p-3.5 bg-slate-50/50 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">RFID UID</p>
                      <p className="text-xs font-mono font-semibold text-indigo-600 mt-1">
                        {selectedStudent.rfid_uid || 'BELUM DITAUTKAN'}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-50/50 rounded-2xl border border-slate-100">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Alamat Tinggal</p>
                    <p className="text-xs font-semibold text-slate-700 mt-1 leading-relaxed">{selectedStudent.address || '-'}</p>
                  </div>
                </div>
              ) : (
                /* Form Fields */
                <form id="student-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {/* NIS */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nomor Induk Siswa (NIS)</label>
                    <input
                      type="text"
                      placeholder="Masukkan NIS unik"
                      {...register('nis')}
                      disabled={modalMode === 'edit'}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400 disabled:opacity-60"
                    />
                    {errors.nis && <p className="text-[10px] text-rose-500 font-bold">{errors.nis.message}</p>}
                  </div>

                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Lengkap</label>
                    <input
                      type="text"
                      placeholder="Masukkan Nama Lengkap Siswa"
                      {...register('full_name')}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
                    />
                    {errors.full_name && <p className="text-[10px] text-rose-500 font-bold">{errors.full_name.message}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Gender */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Jenis Kelamin</label>
                      <select
                        {...register('gender')}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all"
                      >
                        <option value="L">Laki-laki (L)</option>
                        <option value="P">Perempuan (P)</option>
                      </select>
                      {errors.gender && <p className="text-[10px] text-rose-500 font-bold">{errors.gender.message}</p>}
                    </div>

                    {/* Class */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Penempatan Kelas</label>
                      <select
                        {...register('class_id')}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all"
                      >
                        <option value="">Pilih Kelas</option>
                        {classList.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.class_name}
                          </option>
                        ))}
                      </select>
                      {errors.class_id && <p className="text-[10px] text-rose-500 font-bold">{errors.class_id.message}</p>}
                    </div>
                  </div>

                  {/* Birth Date */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tanggal Lahir</label>
                    <input
                      type="date"
                      {...register('birth_date')}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all"
                    />
                    {errors.birth_date && <p className="text-[10px] text-rose-500 font-bold">{errors.birth_date.message}</p>}
                  </div>

                  {/* Address */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Alamat Lengkap</label>
                    <textarea
                      placeholder="Masukkan alamat tinggal lengkap siswa"
                      rows={3}
                      {...register('address')}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400 resize-none"
                    />
                    {errors.address && <p className="text-[10px] text-rose-500 font-bold">{errors.address.message}</p>}
                  </div>
                </form>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2.5 border border-slate-200 hover:bg-slate-100 text-slate-500 font-bold text-xs rounded-2xl transition-colors cursor-pointer"
              >
                Tutup
              </button>
              {modalMode !== 'detail' && (
                <button
                  type="submit"
                  form="student-form"
                  disabled={actionLoading}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-2xl transition-colors shadow-sm cursor-pointer"
                >
                  {actionLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
