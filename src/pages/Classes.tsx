import React, { useState, useEffect } from 'react';
import { useClasses } from '../hooks/useClasses';
import { teacherService } from '../services/teacherService';
import { Teacher } from '../types';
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
  Calendar,
  Sparkles,
  Search,
  User,
  CheckCircle2,
  Settings,
} from 'lucide-react';

// Form Schemas
const classSchema = z.object({
  class_name: z.string().min(2, 'Nama kelas minimal 2 karakter'),
  grade: z.string().min(1, 'Tingkat wajib diisi'),
  homeroom_teacher_id: z.string().min(1, 'Pilih Wali Kelas'),
  academic_year_id: z.string().min(1, 'Pilih Tahun Ajaran'),
});

const academicYearSchema = z.object({
  year_name: z.string().min(4, 'Tahun Ajaran minimal 4 karakter (misal: 2026/2027)'),
});

const semesterSchema = z.object({
  semester_name: z.string().min(3, 'Nama Semester minimal 3 karakter (misal: Ganjil/Genap)'),
  academic_year_id: z.string().min(1, 'Pilih Tahun Ajaran'),
});

type ClassFormInputs = z.infer<typeof classSchema>;
type AcademicYearFormInputs = z.infer<typeof academicYearSchema>;
type SemesterFormInputs = z.infer<typeof semesterSchema>;

export const ClassesPage: React.FC = () => {
  const {
    classes,
    academicYears,
    semesters,
    loading,
    error,
    search,
    setSearch,
    createClass,
    updateClass,
    deleteClass,
    createAcademicYear,
    updateAcademicYear,
    deleteAcademicYear,
    createSemester,
    updateSemester,
    deleteSemester,
  } = useClasses();

  const [activeTab, setActiveTab] = useState<'classes' | 'academic-years' | 'semesters'>('classes');
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Modals controller
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'class' | 'academic-year' | 'semester'>('class');
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedItem, setSelectedItem] = useState<any>(null);

  // Fetch all teachers for dropdown selection
  useEffect(() => {
    teacherService.getAll({ limit: 100 }).then((res) => {
      if (res.success) {
        setTeachers(res.data);
      }
    });
  }, []);

  // Form setups
  const classForm = useForm<ClassFormInputs>({ resolver: zodResolver(classSchema) });
  const academicYearForm = useForm<AcademicYearFormInputs>({ resolver: zodResolver(academicYearSchema) });
  const semesterForm = useForm<SemesterFormInputs>({ resolver: zodResolver(semesterSchema) });

  const openCreateClass = () => {
    setModalType('class');
    setModalMode('create');
    setSelectedItem(null);
    setApiError(null);
    classForm.reset({
      class_name: '',
      grade: '',
      homeroom_teacher_id: '',
      academic_year_id: '',
    });
    setModalOpen(true);
  };

  const openEditClass = (item: any) => {
    setModalType('class');
    setModalMode('edit');
    setSelectedItem(item);
    setApiError(null);
    classForm.reset({
      class_name: item.class_name,
      grade: item.grade,
      homeroom_teacher_id: item.homeroom_teacher_id ? item.homeroom_teacher_id.toString() : '',
      academic_year_id: item.academic_year_id ? item.academic_year_id.toString() : '',
    });
    setModalOpen(true);
  };

  const openCreateAcademicYear = () => {
    setModalType('academic-year');
    setModalMode('create');
    setSelectedItem(null);
    setApiError(null);
    academicYearForm.reset({ year_name: '' });
    setModalOpen(true);
  };

  const openCreateSemester = () => {
    setModalType('semester');
    setModalMode('create');
    setSelectedItem(null);
    setApiError(null);
    semesterForm.reset({ semester_name: '', academic_year_id: '' });
    setModalOpen(true);
  };

  const handleClassSubmit = async (data: ClassFormInputs) => {
    setActionLoading(true);
    setApiError(null);
    try {
      const payload = {
        class_name: data.class_name,
        grade: data.grade,
        homeroom_teacher_id: parseInt(data.homeroom_teacher_id, 10),
        academic_year_id: parseInt(data.academic_year_id, 10),
      };
      if (modalMode === 'create') {
        await createClass(payload);
      } else if (modalMode === 'edit' && selectedItem) {
        await updateClass(selectedItem.id, payload);
      }
      setModalOpen(false);
    } catch (err: any) {
      setApiError(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAcademicYearSubmit = async (data: AcademicYearFormInputs) => {
    setActionLoading(true);
    setApiError(null);
    try {
      await createAcademicYear(data);
      setModalOpen(false);
    } catch (err: any) {
      setApiError(err.message || 'Gagal menyimpan Tahun Ajaran.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSemesterSubmit = async (data: SemesterFormInputs) => {
    setActionLoading(true);
    setApiError(null);
    try {
      const payload = {
        semester_name: data.semester_name,
        academic_year_id: parseInt(data.academic_year_id, 10),
      };
      await createSemester(payload);
      setModalOpen(false);
    } catch (err: any) {
      setApiError(err.message || 'Gagal menyimpan Semester.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleAcademicYearStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await updateAcademicYear(id, { status: newStatus });
    } catch (err: any) {
      alert(err.message || 'Gagal mengubah status.');
    }
  };

  const handleToggleSemesterStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await updateSemester(id, { status: newStatus });
    } catch (err: any) {
      alert(err.message || 'Gagal mengubah status.');
    }
  };

  const handleDeleteClass = async (id: number, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus kelas "${name}"?`)) {
      try {
        await deleteClass(id);
      } catch (err: any) {
        alert(err.message || 'Gagal menghapus kelas.');
      }
    }
  };

  const handleDeleteAcademicYear = async (id: number, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus Tahun Ajaran "${name}"?`)) {
      try {
        await deleteAcademicYear(id);
      } catch (err: any) {
        alert(err.message || 'Gagal menghapus Tahun Ajaran.');
      }
    }
  };

  const handleDeleteSemester = async (id: number, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus Semester "${name}"?`)) {
      try {
        await deleteSemester(id);
      } catch (err: any) {
        alert(err.message || 'Gagal menghapus Semester.');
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
            <span>Master Kelas & Periode</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">Portal Manajemen Kelas</h1>
          <p className="text-slate-500 text-sm max-w-xl">
            Atur klasifikasi penempatan kelas, Tahun Ajaran akademik sekolah, penugasan wali kelas, serta pembagian periode semester secara dinamis.
          </p>
        </div>

        {/* Dynamic Context Button based on Tab */}
        {activeTab === 'classes' && (
          <button
            onClick={openCreateClass}
            className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs px-5 py-3 rounded-2xl transition-all cursor-pointer shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kelas</span>
          </button>
        )}
        {activeTab === 'academic-years' && (
          <button
            onClick={openCreateAcademicYear}
            className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs px-5 py-3 rounded-2xl transition-all cursor-pointer shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Tahun Ajaran</span>
          </button>
        )}
        {activeTab === 'semesters' && (
          <button
            onClick={openCreateSemester}
            className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs px-5 py-3 rounded-2xl transition-all cursor-pointer shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Semester</span>
          </button>
        )}
      </div>

      {/* Tab Switcher */}
      <div className="border-b border-slate-100 flex items-center space-x-6">
        <button
          onClick={() => setActiveTab('classes')}
          className={`pb-4 text-xs font-bold transition-all cursor-pointer relative ${
            activeTab === 'classes' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span>Daftar Kelas</span>
          {activeTab === 'classes' && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-indigo-600 rounded-full"></span>}
        </button>
        <button
          onClick={() => setActiveTab('academic-years')}
          className={`pb-4 text-xs font-bold transition-all cursor-pointer relative ${
            activeTab === 'academic-years' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span>Tahun Ajaran</span>
          {activeTab === 'academic-years' && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-indigo-600 rounded-full"></span>}
        </button>
        <button
          onClick={() => setActiveTab('semesters')}
          className={`pb-4 text-xs font-bold transition-all cursor-pointer relative ${
            activeTab === 'semesters' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span>Semester</span>
          {activeTab === 'semesters' && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-indigo-600 rounded-full"></span>}
        </button>
      </div>

      {/* Primary Data List Area */}
      {loading ? (
        <div className="bg-white border border-slate-100 rounded-3xl py-24 text-center shadow-sm">
          <span className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></span>
          <p className="text-slate-400 text-xs font-semibold mt-3">Menghubungkan ke server database...</p>
        </div>
      ) : error ? (
        <div className="bg-white border border-slate-100 rounded-3xl py-16 text-center max-w-md mx-auto shadow-sm space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h3 className="font-bold text-slate-800 text-sm">Gagal Menyinkronkan Data</h3>
          <p className="text-xs text-slate-500 leading-relaxed">{error}</p>
        </div>
      ) : (
        <>
          {/* TAB 1: CLASSES */}
          {activeTab === 'classes' && (
            <div className="space-y-4">
              {/* Search */}
              <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Cari kelas..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Table List */}
              <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
                {classes.length === 0 ? (
                  <div className="py-24 text-center max-w-sm mx-auto space-y-4">
                    <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">Belum Ada Data Kelas</h3>
                      <p className="text-xs text-slate-500 leading-relaxed mt-1">
                        Daftarkan kelas pertama di sekolah Anda untuk memulai klasifikasi data siswa.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/50">
                          <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tingkat</th>
                          <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Kelas</th>
                          <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Wali Kelas</th>
                          <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tahun Ajaran</th>
                          <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Jumlah Siswa</th>
                          <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {classes.map((cls) => (
                          <tr key={cls.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="py-4 px-6 text-xs font-bold text-slate-600">Tingkat {cls.grade}</td>
                            <td className="py-4 px-6">
                              <p className="text-xs font-extrabold text-slate-800 group-hover:text-indigo-600 transition-colors">
                                {cls.class_name}
                              </p>
                            </td>
                            <td className="py-4 px-6 text-xs font-semibold text-slate-500">
                              {cls.homeroom_teacher || 'Belum Ditunjuk'}
                            </td>
                            <td className="py-4 px-6 text-xs font-medium text-slate-500">{cls.academic_year || '-'}</td>
                            <td className="py-4 px-6">
                              <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100">
                                {cls.student_count || 0} Siswa
                              </span>
                            </td>
                            <td className="py-4 px-6 text-right space-x-1 whitespace-nowrap">
                              <button
                                onClick={() => openEditClass(cls)}
                                title="Edit"
                                className="p-1.5 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteClass(cls.id, cls.class_name)}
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
            </div>
          )}

          {/* TAB 2: ACADEMIC YEARS */}
          {activeTab === 'academic-years' && (
            <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
              {academicYears.length === 0 ? (
                <div className="py-24 text-center max-w-sm mx-auto space-y-4">
                  <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">Belum Ada Tahun Ajaran</h3>
                    <p className="text-xs text-slate-500 leading-relaxed mt-1">
                      Data tahun ajaran akademik belum terdaftar pada sistem database.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/50">
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">ID</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tahun Ajaran</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status Aktif</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {academicYears.map((ay) => (
                        <tr key={ay.id} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="py-4 px-6 text-xs font-mono text-slate-400">#{ay.id}</td>
                          <td className="py-4 px-6">
                            <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                              Tahun Ajaran {ay.year_name}
                            </p>
                          </td>
                          <td className="py-4 px-6">
                            <button
                              onClick={() => handleToggleAcademicYearStatus(ay.id, ay.status)}
                              className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase transition-all border cursor-pointer active:scale-95 ${
                                ay.status === 'active'
                                  ? 'bg-emerald-50 text-emerald-600 border-emerald-150'
                                  : 'bg-slate-50 text-slate-400 border-slate-200'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${ay.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                              <span>{ay.status === 'active' ? 'Aktif (Klik Nonaktif)' : 'Tidak Aktif (Klik Aktif)'}</span>
                            </button>
                          </td>
                          <td className="py-4 px-6 text-right whitespace-nowrap">
                            <button
                              onClick={() => handleDeleteAcademicYear(ay.id, ay.year_name)}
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
          )}

          {/* TAB 3: SEMESTERS */}
          {activeTab === 'semesters' && (
            <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
              {semesters.length === 0 ? (
                <div className="py-24 text-center max-w-sm mx-auto space-y-4">
                  <Settings className="w-12 h-12 text-slate-300 mx-auto" />
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">Belum Ada Periode Semester</h3>
                    <p className="text-xs text-slate-500 leading-relaxed mt-1">
                      Data periode semester belum terdaftar pada sistem database.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/50">
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">ID</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Semester</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tahun Ajaran</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status Aktif</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {semesters.map((sem) => (
                        <tr key={sem.id} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="py-4 px-6 text-xs font-mono text-slate-400">#{sem.id}</td>
                          <td className="py-4 px-6">
                            <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                              Semester {sem.semester_name}
                            </p>
                          </td>
                          <td className="py-4 px-6 text-xs font-semibold text-slate-500">
                            {sem.academic_year_name || 'Tahun Ajaran Terkait'}
                          </td>
                          <td className="py-4 px-6">
                            <button
                              onClick={() => handleToggleSemesterStatus(sem.id, sem.status)}
                              className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase transition-all border cursor-pointer active:scale-95 ${
                                sem.status === 'active'
                                  ? 'bg-emerald-50 text-emerald-600 border-emerald-150'
                                  : 'bg-slate-50 text-slate-400 border-slate-200'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${sem.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                              <span>{sem.status === 'active' ? 'Aktif (Klik Nonaktif)' : 'Tidak Aktif (Klik Aktif)'}</span>
                            </button>
                          </td>
                          <td className="py-4 px-6 text-right whitespace-nowrap">
                            <button
                              onClick={() => handleDeleteSemester(sem.id, sem.semester_name)}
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
          )}
        </>
      )}

      {/* Main Overlay Modal for Class / Academic Year / Semester creation */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-150 rounded-3xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 tracking-tight text-sm uppercase">
                {modalType === 'class' && (modalMode === 'create' ? 'Registrasi Kelas Baru' : 'Perbarui Kelas')}
                {modalType === 'academic-year' && 'Tambah Tahun Ajaran Baru'}
                {modalType === 'semester' && 'Tambah Periode Semester Baru'}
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

              {/* Form 1: Class CRUD */}
              {modalType === 'class' && (
                <form id="class-form" onSubmit={classForm.handleSubmit(handleClassSubmit)} className="space-y-4">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Kelas</label>
                    <input
                      type="text"
                      placeholder="Contoh: XII RPL 1, XI IPA 3"
                      {...classForm.register('class_name')}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
                    />
                    {classForm.formState.errors.class_name && (
                      <p className="text-[10px] text-rose-500 font-bold">{classForm.formState.errors.class_name.message}</p>
                    )}
                  </div>

                  {/* Grade / Tingkat */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tingkat / Grade</label>
                    <select
                      {...classForm.register('grade')}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all"
                    >
                      <option value="">Pilih Tingkat</option>
                      <option value="X">Sepuluh (X)</option>
                      <option value="XI">Sebelas (XI)</option>
                      <option value="XII">Dua Belas (XII)</option>
                    </select>
                    {classForm.formState.errors.grade && (
                      <p className="text-[10px] text-rose-500 font-bold">{classForm.formState.errors.grade.message}</p>
                    )}
                  </div>

                  {/* Homeroom Teacher */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Wali Kelas</label>
                    <select
                      {...classForm.register('homeroom_teacher_id')}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all"
                    >
                      <option value="">Pilih Wali Kelas</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.full_name}
                        </option>
                      ))}
                    </select>
                    {classForm.formState.errors.homeroom_teacher_id && (
                      <p className="text-[10px] text-rose-500 font-bold">{classForm.formState.errors.homeroom_teacher_id.message}</p>
                    )}
                  </div>

                  {/* Academic Year */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tahun Ajaran</label>
                    <select
                      {...classForm.register('academic_year_id')}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all"
                    >
                      <option value="">Pilih Tahun Ajaran</option>
                      {academicYears.map((ay) => (
                        <option key={ay.id} value={ay.id}>
                          Tahun Ajaran {ay.year_name} {ay.status === 'active' ? '(Aktif)' : ''}
                        </option>
                      ))}
                    </select>
                    {classForm.formState.errors.academic_year_id && (
                      <p className="text-[10px] text-rose-500 font-bold">{classForm.formState.errors.academic_year_id.message}</p>
                    )}
                  </div>
                </form>
              )}

              {/* Form 2: Academic Year CRUD */}
              {modalType === 'academic-year' && (
                <form id="academic-year-form" onSubmit={academicYearForm.handleSubmit(handleAcademicYearSubmit)} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Tahun Ajaran</label>
                    <input
                      type="text"
                      placeholder="Contoh: 2026/2027"
                      {...academicYearForm.register('year_name')}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
                    />
                    {academicYearForm.formState.errors.year_name && (
                      <p className="text-[10px] text-rose-500 font-bold">{academicYearForm.formState.errors.year_name.message}</p>
                    )}
                  </div>
                </form>
              )}

              {/* Form 3: Semester CRUD */}
              {modalType === 'semester' && (
                <form id="semester-form" onSubmit={semesterForm.handleSubmit(handleSemesterSubmit)} className="space-y-4">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Semester</label>
                    <input
                      type="text"
                      placeholder="Contoh: Ganjil, Genap"
                      {...semesterForm.register('semester_name')}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400"
                    />
                    {semesterForm.formState.errors.semester_name && (
                      <p className="text-[10px] text-rose-500 font-bold">{semesterForm.formState.errors.semester_name.message}</p>
                    )}
                  </div>

                  {/* Academic Year Relation */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tahun Ajaran</label>
                    <select
                      {...semesterForm.register('academic_year_id')}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-bold text-slate-600 outline-none transition-all"
                    >
                      <option value="">Pilih Tahun Ajaran</option>
                      {academicYears.map((ay) => (
                        <option key={ay.id} value={ay.id}>
                          Tahun Ajaran {ay.year_name}
                        </option>
                      ))}
                    </select>
                    {semesterForm.formState.errors.academic_year_id && (
                      <p className="text-[10px] text-rose-500 font-bold">{semesterForm.formState.errors.academic_year_id.message}</p>
                    )}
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
              <button
                type="submit"
                form={
                  modalType === 'class'
                    ? 'class-form'
                    : modalType === 'academic-year'
                    ? 'academic-year-form'
                    : 'semester-form'
                }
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
