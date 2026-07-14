import React, { useState, useEffect } from 'react';
import { useTeachers } from '../hooks/useTeachers';
import { subjectService } from '../services/subjectService';
import { Subject } from '../types';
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
  GraduationCap,
  Sparkles,
  Phone,
  Mail,
  User,
  BookOpen,
} from 'lucide-react';

const teacherSchema = z.object({
  nip: z.string().min(3, 'NIP minimal 3 karakter').max(30, 'NIP maksimal 30 karakter'),
  full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter'),
  gender: z.enum(['L', 'P']),
  phone: z.string().min(8, 'No. Telepon minimal 8 angka').max(15, 'No. Telepon maksimal 15 angka'),
  email: z.string().email('Format email tidak valid'),
  subject_id: z.string().min(1, 'Pilih mata pelajaran pengampu'),
});

type TeacherFormInputs = z.infer<typeof teacherSchema>;

export const TeachersPage: React.FC = () => {
  const {
    teachers,
    loading,
    error,
    page,
    setPage,
    totalPages,
    totalData,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    createTeacher,
    updateTeacher,
    deleteTeacher,
  } = useTeachers();

  const [subjectList, setSubjectList] = useState<Subject[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<any>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'detail'>('create');
  const [apiError, setApiError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Load subjects
  useEffect(() => {
    subjectService.getAll().then((res) => {
      if (res.success) {
        setSubjectList(res.data);
      }
    });
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TeacherFormInputs>({
    resolver: zodResolver(teacherSchema),
  });

  const openCreateModal = () => {
    setModalMode('create');
    setSelectedTeacher(null);
    setApiError(null);
    reset({
      nip: '',
      full_name: '',
      gender: 'L',
      phone: '',
      email: '',
      subject_id: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (teacher: any) => {
    setModalMode('edit');
    setSelectedTeacher(teacher);
    setApiError(null);
    reset({
      nip: teacher.nip,
      full_name: teacher.full_name,
      gender: teacher.gender,
      phone: teacher.phone || '',
      email: teacher.email || '',
      subject_id: teacher.subject_id ? teacher.subject_id.toString() : '',
    });
    setModalOpen(true);
  };

  const openDetailModal = (teacher: any) => {
    setModalMode('detail');
    setSelectedTeacher(teacher);
    setModalOpen(true);
  };

  const onSubmit = async (data: TeacherFormInputs) => {
    setActionLoading(true);
    setApiError(null);
    try {
      const payload = {
        ...data,
        subject_id: parseInt(data.subject_id, 10),
      };
      if (modalMode === 'create') {
        await createTeacher(payload);
      } else if (modalMode === 'edit' && selectedTeacher) {
        await updateTeacher(selectedTeacher.id, payload);
      }
      setModalOpen(false);
    } catch (err: any) {
      setApiError(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data guru "${name}"?`)) {
      setActionLoading(true);
      try {
        await deleteTeacher(id);
      } catch (err: any) {
        alert(err.message || 'Gagal menghapus data guru');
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
            <span>Master Data Pendidik</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">Portal Manajemen Guru</h1>
          <p className="text-slate-500 text-sm max-w-xl">
            Kelola data staf pendidik sekolah (NIP, kualifikasi pengampu bidang studi/mata pelajaran, rekapitulasi penugasan wali kelas, serta info kontak).
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs px-5 py-3 rounded-2xl transition-all cursor-pointer shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Guru</span>
        </button>
      </div>

      {/* Filters and Search Panel */}
      <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama atau NIP..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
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
        ) : teachers.length === 0 ? (
          <div className="py-24 text-center max-w-sm mx-auto space-y-4">
            <GraduationCap className="w-12 h-12 text-slate-300 mx-auto" />
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Tidak Ada Data Guru</h3>
              <p className="text-xs text-slate-500 leading-relaxed mt-1">
                Data pendidik tidak ditemukan untuk pencarian atau filter yang ditentukan.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">NIP</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Lengkap</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">L/P</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mata Pelajaran</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kontak</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teachers.map((teacher) => (
                  <tr key={teacher.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="py-4 px-6 text-xs font-mono font-semibold text-slate-500">{teacher.nip}</td>
                    <td className="py-4 px-6">
                      <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                        {teacher.full_name}
                      </p>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-extrabold ${teacher.gender === 'L' ? 'bg-sky-50 text-sky-600' : 'bg-pink-50 text-pink-600'}`}>
                        {teacher.gender}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-xs font-semibold text-slate-500">
                      {teacher.subject_name || 'Umum / Belum Diplot'}
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-slate-600">{teacher.phone || '-'}</p>
                        <p className="text-[10px] text-slate-400 font-medium">{teacher.email || '-'}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        teacher.status === 'active'
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          : 'bg-rose-50 text-rose-600 border border-rose-100'
                      }`}>
                        {teacher.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => openDetailModal(teacher)}
                        title="Detail"
                        className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => openEditModal(teacher)}
                        title="Edit"
                        className="p-1.5 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(teacher.id, teacher.full_name)}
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
        {teachers.length > 0 && !loading && (
          <div className="bg-slate-50/50 border-t border-slate-100 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase text-center sm:text-left">
              Menampilkan {teachers.length} dari {totalData} Guru terdaftar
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
                {modalMode === 'create' && 'Registrasi Guru Baru'}
                {modalMode === 'edit' && 'Perbarui Data Guru'}
                {modalMode === 'detail' && 'Detail Profil Guru'}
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

              {modalMode === 'detail' && selectedTeacher ? (
                <div className="space-y-4">
                  {/* Profile Section */}
                  <div className="flex items-center space-x-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-full">
                      <User className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm leading-tight">{selectedTeacher.full_name}</h4>
                      <p className="text-xs text-slate-500 font-semibold mt-0.5">NIP: {selectedTeacher.nip}</p>
                    </div>
                  </div>

                  {/* Fields list */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3.5 bg-slate-50/50 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Jenis Kelamin</p>
                      <p className="text-xs font-semibold text-slate-700 mt-1">
                        {selectedTeacher.gender === 'L' ? 'Laki-laki (L)' : 'Perempuan (P)'}
                      </p>
                    </div>

                    <div className="p-3.5 bg-slate-50/50 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Mata Pelajaran</p>
                      <p className="text-xs font-semibold text-slate-700 mt-1">
                        {selectedTeacher.subject_name || 'Umum'}
                      </p>
                    </div>
                  </div>

                  {/* Contact details */}
                  <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-3.5">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Detail Kontak Kepegawaian</p>
                    <div className="space-y-2.5">
                      <div className="flex items-center space-x-2.5 text-xs">
                        <Phone className="w-4 h-4 text-slate-400" />
                        <span className="font-bold text-slate-700">{selectedTeacher.phone || '-'}</span>
                      </div>
                      <div className="flex items-center space-x-2.5 text-xs">
                        <Mail className="w-4 h-4 text-slate-400" />
                        <span className="font-semibold text-slate-600">{selectedTeacher.email || '-'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Form Fields */
                <form id="teacher-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {/* NIP */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nomor Induk Pegawai (NIP)</label>
                    <input
                      type="text"
                      placeholder="Masukkan NIP unik guru"
                      {...register('nip')}
                      disabled={modalMode === 'edit'}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400 disabled:opacity-60"
                    />
                    {errors.nip && <p className="text-[10px] text-rose-500 font-bold">{errors.nip.message}</p>}
                  </div>

                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Lengkap</label>
                    <input
                      type="text"
                      placeholder="Masukkan Nama Lengkap Beserta Gelar"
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

                    {/* Subject */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mata Pelajaran Diajar</label>
                      <select
                        {...register('subject_id')}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all"
                      >
                        <option value="">Pilih Mata Pelajaran</option>
                        {subjectList.map((sub) => (
                          <option key={sub.id} value={sub.id}>
                            {sub.subject_name} ({sub.subject_code})
                          </option>
                        ))}
                      </select>
                      {errors.subject_id && <p className="text-[10px] text-rose-500 font-bold">{errors.subject_id.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Phone */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">No. WhatsApp/Telepon</label>
                      <input
                        type="text"
                        placeholder="Contoh: 08123456789"
                        {...register('phone')}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
                      />
                      {errors.phone && <p className="text-[10px] text-rose-500 font-bold">{errors.phone.message}</p>}
                    </div>

                    {/* Email */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Alamat Email Resmi</label>
                      <input
                        type="email"
                        placeholder="Contoh: guru@sekolah.sch.id"
                        {...register('email')}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
                      />
                      {errors.email && <p className="text-[10px] text-rose-500 font-bold">{errors.email.message}</p>}
                    </div>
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
                  form="teacher-form"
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
