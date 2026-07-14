import React, { useState, useEffect } from 'react';
import { useRFID } from '../hooks/useRFID';
import { studentService } from '../services/studentService';
import { teacherService } from '../services/teacherService';
import { Student, Teacher, RFIDCard } from '../types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Plus,
  Edit2,
  Trash2,
  X,
  AlertCircle,
  CreditCard,
  Rss,
  Sparkles,
  Search,
  UserCheck,
  CheckCircle2,
  Activity,
  Cpu,
} from 'lucide-react';

const cardSchema = z.object({
  uid: z.string().min(4, 'UID minimal 4 karakter').max(30, 'UID maksimal 30 karakter'),
  status: z.enum(['active', 'inactive', 'lost']),
});

const assignSchema = z.object({
  uid: z.string().min(4, 'Pilih atau masukkan UID Kartu'),
  owner_type: z.enum(['student', 'teacher']),
  owner_id: z.string().min(1, 'Pilih pemilik kartu'),
});

type CardFormInputs = z.infer<typeof cardSchema>;
type AssignFormInputs = z.infer<typeof assignSchema>;

export const RFIDPage: React.FC = () => {
  const {
    cards,
    readers,
    pagination,
    loading,
    error,
    search,
    setSearch,
    status,
    setStatus,
    page,
    setPage,
    registerCard,
    updateCard,
    deleteCard,
    assignCard,
  } = useRFID();

  const [activeTab, setActiveTab] = useState<'cards' | 'readers'>('cards');
  
  // States for owners dropdown
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [ownersLoading, setOwnersLoading] = useState(false);

  // Modals controller
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [cardModalMode, setCardModalMode] = useState<'create' | 'edit'>('create');
  const [selectedCard, setSelectedCard] = useState<RFIDCard | null>(null);

  const [assignModalOpen, setAssignModalOpen] = useState(false);

  const [apiError, setApiError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Form setups
  const cardForm = useForm<CardFormInputs>({
    resolver: zodResolver(cardSchema),
    defaultValues: { uid: '', status: 'active' },
  });

  const assignForm = useForm<AssignFormInputs>({
    resolver: zodResolver(assignSchema),
    defaultValues: { uid: '', owner_type: 'student', owner_id: '' },
  });

  const watchOwnerType = assignForm.watch('owner_type');

  // Load students/teachers for assignment dropdowns
  const loadOwnersData = async () => {
    setOwnersLoading(true);
    try {
      const [stuRes, teaRes] = await Promise.all([
        studentService.getAll({ limit: 100 }),
        teacherService.getAll({ limit: 100 }),
      ]);
      if (stuRes.success) setStudents(stuRes.data);
      if (teaRes.success) setTeachers(teaRes.data);
    } catch (err) {
      console.error('Gagal mengambil data siswa/guru:', err);
    } finally {
      setOwnersLoading(false);
    }
  };

  useEffect(() => {
    if (assignModalOpen) {
      loadOwnersData();
    }
  }, [assignModalOpen]);

  const openCreateCard = () => {
    setCardModalMode('create');
    setSelectedCard(null);
    setApiError(null);
    cardForm.reset({ uid: '', status: 'active' });
    setCardModalOpen(true);
  };

  const openEditCard = (card: RFIDCard) => {
    setCardModalMode('edit');
    setSelectedCard(card);
    setApiError(null);
    cardForm.reset({ uid: card.uid, status: card.status });
    setCardModalOpen(true);
  };

  const openAssignCard = (cardUid = '') => {
    setApiError(null);
    assignForm.reset({ uid: cardUid, owner_type: 'student', owner_id: '' });
    setAssignModalOpen(true);
  };

  const handleCardSubmit = async (data: CardFormInputs) => {
    setActionLoading(true);
    setApiError(null);
    try {
      if (cardModalMode === 'create') {
        const res = await registerCard(data);
        if (!res.success) throw new Error(res.message);
      } else if (cardModalMode === 'edit' && selectedCard) {
        const res = await updateCard(selectedCard.id, { status: data.status });
        if (!res.success) throw new Error(res.message);
      }
      setCardModalOpen(false);
    } catch (err: any) {
      setApiError(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignSubmit = async (data: AssignFormInputs) => {
    setActionLoading(true);
    setApiError(null);
    try {
      const res = await assignCard({
        uid: data.uid,
        owner_type: data.owner_type,
        owner_id: parseInt(data.owner_id, 10),
      });
      if (!res.success) throw new Error(res.message);
      setAssignModalOpen(false);
    } catch (err: any) {
      setApiError(err.message || 'Gagal menautkan kartu RFID.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteCard = async (id: number, uid: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus kartu RFID dengan UID "${uid}"?`)) {
      setActionLoading(true);
      try {
        const res = await deleteCard(id);
        if (!res.success) throw new Error(res.message);
      } catch (err: any) {
        alert(err.message || 'Gagal menghapus kartu RFID.');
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
            <span>Manajemen IoT & Kartu</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">Portal Manajemen Kartu RFID</h1>
          <p className="text-slate-500 text-sm max-w-xl">
            Kelola data kartu RFID fisik, hubungkan dengan biodata siswa/guru, pantau status keaktifan kartu, serta monitoring status pembaca RFID.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => openAssignCard()}
            className="flex items-center justify-center space-x-2 border border-slate-200 hover:bg-slate-50 active:scale-95 text-slate-600 font-bold text-xs px-4 py-3 rounded-2xl transition-all cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            <span>Tautkan Kartu</span>
          </button>
          <button
            onClick={openCreateCard}
            className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs px-5 py-3 rounded-2xl transition-all cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Registrasi Kartu</span>
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="border-b border-slate-100 flex items-center space-x-6">
        <button
          onClick={() => setActiveTab('cards')}
          className={`pb-4 text-xs font-bold transition-all cursor-pointer relative ${
            activeTab === 'cards' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span>Daftar Kartu RFID</span>
          {activeTab === 'cards' && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-indigo-600 rounded-full"></span>}
        </button>
        <button
          onClick={() => setActiveTab('readers')}
          className={`pb-4 text-xs font-bold transition-all cursor-pointer relative ${
            activeTab === 'readers' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span>Status Reader RFID ({readers.filter((r) => r.status === 'online').length}/{readers.length})</span>
          {activeTab === 'readers' && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-indigo-600 rounded-full"></span>}
        </button>
      </div>

      {/* Primary Data List Area */}
      {activeTab === 'cards' && (
        <div className="space-y-4">
          {/* Filters Panel */}
          <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Cari UID atau pemilik kartu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all"
              >
                <option value="">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
                <option value="lost">Hilang</option>
              </select>
            </div>
          </div>

          {/* Table List */}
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
            ) : cards.length === 0 ? (
              <div className="py-24 text-center max-w-sm mx-auto space-y-4">
                <CreditCard className="w-12 h-12 text-slate-300 mx-auto" />
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">Belum Ada Kartu RFID</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mt-1">
                    Daftarkan kartu RFID fisik pertama Anda untuk menautkannya ke profil akademik.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/50">
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">UID RFID</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pemilik</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status Kartu</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {cards.map((card) => (
                        <tr key={card.id} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="py-4 px-6 text-xs font-mono font-bold text-indigo-600 bg-indigo-50/10 rounded-xl max-w-[150px] truncate">
                            {card.uid}
                          </td>
                          <td className="py-4 px-6">
                            {card.owner_name ? (
                              <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                                {card.owner_name}
                              </p>
                            ) : (
                              <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100">
                                Belum Ditautkan
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-6">
                            <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase transition-all border ${
                              card.status === 'active'
                                ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                : card.status === 'inactive'
                                ? 'bg-slate-50 text-slate-400 border-slate-200'
                                : 'bg-rose-50 text-rose-600 border-rose-100'
                            }`}>
                              <span>
                                {card.status === 'active' ? 'Aktif' : card.status === 'inactive' ? 'Nonaktif' : 'Hilang'}
                              </span>
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right space-x-1 whitespace-nowrap">
                            {!card.owner_id && (
                              <button
                                onClick={() => openAssignCard(card.uid)}
                                title="Tautkan Pemilik"
                                className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-indigo-600 rounded-lg transition-colors cursor-pointer"
                              >
                                <UserCheck className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => openEditCard(card)}
                              title="Edit"
                              className="p-1.5 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteCard(card.id, card.uid)}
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

                {/* Pagination Footer */}
                {pagination.totalPages > 1 && (
                  <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-400">
                    <span>Halaman {pagination.page} dari {pagination.totalPages} ({pagination.totalData} data)</span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50 text-slate-500 font-bold"
                      >
                        Sebelumnya
                      </button>
                      <button
                        onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                        disabled={page === pagination.totalPages}
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50 text-slate-500 font-bold"
                      >
                        Berikutnya
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Readers List */}
      {activeTab === 'readers' && (
        <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
          {readers.length === 0 ? (
            <div className="py-24 text-center max-w-sm mx-auto space-y-4">
              <Rss className="w-12 h-12 text-slate-300 mx-auto" />
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Tidak Ada Reader Terdaftar</h3>
                <p className="text-xs text-slate-500 leading-relaxed mt-1">
                  Harap hubungkan atau daftarkan modul hardware pembaca RFID (ESP32) Anda terlebih dahulu.
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Alat</th>
                    <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lokasi / Penempatan</th>
                    <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status Koneksi</th>
                    <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Last Heartbeat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {readers.map((reader) => (
                    <tr key={reader.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="py-4 px-6 font-bold text-xs text-slate-800">
                        {reader.device_name}
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-500">
                        {reader.location}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          reader.status === 'online'
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                            : reader.status === 'offline'
                            ? 'bg-rose-50 text-rose-600 border-rose-100'
                            : 'bg-amber-50 text-amber-600 border-amber-100'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${reader.status === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
                          <span>{reader.status}</span>
                        </span>
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-400">
                        {reader.last_heartbeat ? new Date(reader.last_heartbeat).toLocaleString('id-ID') : 'Belum Pernah'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* CARD REGISTRATION & EDIT MODAL */}
      {cardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-150 rounded-3xl w-full max-w-md shadow-xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 tracking-tight text-sm uppercase">
                {cardModalMode === 'create' ? 'Registrasi Kartu RFID Baru' : 'Edit Kartu RFID'}
              </h3>
              <button
                onClick={() => setCardModalOpen(false)}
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

              <form id="card-form" onSubmit={cardForm.handleSubmit(handleCardSubmit)} className="space-y-4">
                {/* UID */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">UID RFID Kartu (Hex)</label>
                  <input
                    type="text"
                    placeholder="Contoh: AA:BB:CC:DD atau 12345678"
                    {...cardForm.register('uid')}
                    disabled={cardModalMode === 'edit'}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-mono font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400 disabled:opacity-60"
                  />
                  {cardForm.formState.errors.uid && (
                    <p className="text-[10px] text-rose-500 font-bold">{cardForm.formState.errors.uid.message}</p>
                  )}
                </div>

                {/* Status */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status Kartu</label>
                  <select
                    {...cardForm.register('status')}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all"
                  >
                    <option value="active">Aktif</option>
                    <option value="inactive">Nonaktif</option>
                    <option value="lost">Hilang (Akses Diblokir)</option>
                  </select>
                </div>
              </form>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setCardModalOpen(false)}
                className="px-4 py-2.5 border border-slate-200 hover:bg-slate-100 text-slate-500 font-bold text-xs rounded-2xl transition-colors cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="submit"
                form="card-form"
                disabled={actionLoading}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-2xl transition-colors shadow-sm cursor-pointer"
              >
                {actionLoading ? 'Menyimpan...' : 'Simpan Kartu'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CARD ASSIGNMENT MODAL */}
      {assignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-150 rounded-3xl w-full max-w-md shadow-xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 tracking-tight text-sm uppercase">
                Tautkan Kartu RFID ke Pemilik
              </h3>
              <button
                onClick={() => setAssignModalOpen(false)}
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

              <form id="assign-form" onSubmit={assignForm.handleSubmit(handleAssignSubmit)} className="space-y-4">
                {/* UID Input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">UID RFID Kartu</label>
                  <input
                    type="text"
                    placeholder="Masukkan atau tempel UID RFID..."
                    {...assignForm.register('uid')}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-mono font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
                  />
                  {assignForm.formState.errors.uid && (
                    <p className="text-[10px] text-rose-500 font-bold">{assignForm.formState.errors.uid.message}</p>
                  )}
                </div>

                {/* Owner Type */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tipe Pengguna</label>
                  <select
                    {...assignForm.register('owner_type')}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all"
                  >
                    <option value="student">Siswa</option>
                    <option value="teacher">Guru</option>
                  </select>
                </div>

                {/* Owner Dropdown */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pilih Orang</label>
                  {ownersLoading ? (
                    <div className="text-xs text-slate-400 font-semibold flex items-center py-2">
                      <span className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mr-2"></span>
                      Memuat daftar...
                    </div>
                  ) : (
                    <select
                      {...assignForm.register('owner_id')}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all"
                    >
                      <option value="">-- Pilih Orang --</option>
                      {watchOwnerType === 'student'
                        ? students.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.full_name} ({s.nis} - {s.class_name || 'Tanpa Kelas'})
                            </option>
                          ))
                        : teachers.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.full_name} ({t.nip} - {t.subject_name || 'Mapel Umum'})
                            </option>
                          ))}
                    </select>
                  )}
                  {assignForm.formState.errors.owner_id && (
                    <p className="text-[10px] text-rose-500 font-bold">{assignForm.formState.errors.owner_id.message}</p>
                  )}
                </div>
              </form>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="px-4 py-2.5 border border-slate-200 hover:bg-slate-100 text-slate-500 font-bold text-xs rounded-2xl transition-colors cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="submit"
                form="assign-form"
                disabled={actionLoading}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-2xl transition-colors shadow-sm cursor-pointer"
              >
                {actionLoading ? 'Menghubungkan...' : 'Tautkan Kartu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
