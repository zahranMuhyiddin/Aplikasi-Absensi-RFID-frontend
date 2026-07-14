import React, { useState } from 'react';
import { useSubjects } from '../hooks/useSubjects';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Plus,
  Edit2,
  Trash2,
  X,
  AlertCircle,
  BookOpen,
  Sparkles,
  Search,
} from 'lucide-react';

const subjectSchema = z.object({
  subject_code: z.string().min(2, 'Kode Mapel minimal 2 karakter').max(10, 'Kode Mapel maksimal 10 karakter'),
  subject_name: z.string().min(3, 'Nama Mapel minimal 3 karakter'),
  description: z.string().optional(),
});

type SubjectFormInputs = z.infer<typeof subjectSchema>;

export const SubjectsPage: React.FC = () => {
  const {
    subjects,
    loading,
    error,
    search,
    setSearch,
    createSubject,
    updateSubject,
    deleteSubject,
  } = useSubjects();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedSubject, setSelectedSubject] = useState<any>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SubjectFormInputs>({
    resolver: zodResolver(subjectSchema),
  });

  const openCreateModal = () => {
    setModalMode('create');
    setSelectedSubject(null);
    setApiError(null);
    reset({
      subject_code: '',
      subject_name: '',
      description: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (sub: any) => {
    setModalMode('edit');
    setSelectedSubject(sub);
    setApiError(null);
    reset({
      subject_code: sub.subject_code,
      subject_name: sub.subject_name,
      description: sub.description || '',
    });
    setModalOpen(true);
  };

  const onSubmit = async (data: SubjectFormInputs) => {
    setActionLoading(true);
    setApiError(null);
    try {
      if (modalMode === 'create') {
        await createSubject(data);
      } else if (modalMode === 'edit' && selectedSubject) {
        await updateSubject(selectedSubject.id, data);
      }
      setModalOpen(false);
    } catch (err: any) {
      setApiError(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus mata pelajaran "${name}"?`)) {
      setActionLoading(true);
      try {
        await deleteSubject(id);
      } catch (err: any) {
        alert(err.message || 'Gagal menghapus mata pelajaran.');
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
            <span>Master Kurikulum Sekolah</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">Portal Manajemen Mata Pelajaran</h1>
          <p className="text-slate-500 text-sm max-w-xl">
            Kelola data bidang studi kurikulum (Kode Mapel, Nama Bidang Studi, alokasi guru pengampu, serta deskripsi kompetensi dasar) secara tersistem.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs px-5 py-3 rounded-2xl transition-all cursor-pointer shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Mapel</span>
        </button>
      </div>

      {/* Filters and Search Panel */}
      <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Cari mata pelajaran..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
          />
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
        ) : subjects.length === 0 ? (
          <div className="py-24 text-center max-w-sm mx-auto space-y-4">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Tidak Ada Mata Pelajaran</h3>
              <p className="text-xs text-slate-500 leading-relaxed mt-1">
                Data mata pelajaran tidak ditemukan untuk kriteria pencarian yang ditentukan.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kode Mapel</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Mata Pelajaran</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Deskripsi Kurikulum</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subjects.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="py-4 px-6 text-xs font-mono font-bold text-indigo-600 bg-indigo-50/10 rounded-xl max-w-[120px] truncate">
                      {sub.subject_code}
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-xs font-extrabold text-slate-800 group-hover:text-indigo-600 transition-colors">
                        {sub.subject_name}
                      </p>
                    </td>
                    <td className="py-4 px-6 text-xs font-medium text-slate-400 max-w-sm truncate">
                      {sub.description || 'Tidak ada deskripsi kurikulum tambahan'}
                    </td>
                    <td className="py-4 px-6 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => openEditModal(sub)}
                        title="Edit"
                        className="p-1.5 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(sub.id, sub.subject_name)}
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
      </div>

      {/* Main Overlay Modal for Subject Creation / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-150 rounded-3xl w-full max-w-md shadow-xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 tracking-tight text-sm uppercase">
                {modalMode === 'create' ? 'Registrasi Mata Pelajaran Baru' : 'Perbarui Mata Pelajaran'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {apiError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-start space-x-2 text-[11px] text-rose-600 leading-relaxed font-semibold">
                  <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                  <span>{apiError}</span>
                </div>
              )}

              <form id="subject-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Code */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kode Mata Pelajaran</label>
                  <input
                    type="text"
                    placeholder="Contoh: MAT, IPA-10, BIN"
                    {...register('subject_code')}
                    disabled={modalMode === 'edit'}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400 disabled:opacity-60"
                  />
                  {errors.subject_code && (
                    <p className="text-[10px] text-rose-500 font-bold">{errors.subject_code.message}</p>
                  )}
                </div>

                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Mata Pelajaran</label>
                  <input
                    type="text"
                    placeholder="Contoh: Matematika Wajib, IPA Biologi"
                    {...register('subject_name')}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
                  />
                  {errors.subject_name && (
                    <p className="text-[10px] text-rose-500 font-bold">{errors.subject_name.message}</p>
                  )}
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Deskripsi Tambahan</label>
                  <textarea
                    placeholder="Tuliskan catatan kurikulum, jam pelajaran wajib, atau penjelasan singkat mata pelajaran ini"
                    rows={3}
                    {...register('description')}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400 resize-none"
                  />
                </div>
              </form>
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
              <button
                type="submit"
                form="subject-form"
                disabled={actionLoading}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-2xl transition-colors shadow-sm cursor-pointer"
              >
                {actionLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
