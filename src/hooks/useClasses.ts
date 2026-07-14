import { useState, useEffect, useCallback } from 'react';
import { classService, ClassFormData, AcademicYear, Semester } from '../services/classService';
import { Class } from '../types';

export const useClasses = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');

  const fetchClassesAndMetadata = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [classRes, ayRes, semRes] = await Promise.all([
        classService.getAll({ search: search || undefined }).catch(() => ({ success: false, data: [] })),
        classService.getAcademicYears().catch(() => ({ success: false, data: [] })),
        classService.getSemesters().catch(() => ({ success: false, data: [] })),
      ]);

      if (classRes.success) {
        setClasses(classRes.data);
      }
      if (ayRes.success) {
        setAcademicYears(ayRes.data);
      }
      if (semRes.success) {
        setSemesters(semRes.data);
      }
    } catch (err: any) {
      setError(err.message || 'Gagal memuat data kelas.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchClassesAndMetadata();
  }, [fetchClassesAndMetadata]);

  // Class CRUD operations
  const createClass = async (data: ClassFormData) => {
    try {
      const response = await classService.create(data);
      if (response.success) {
        fetchClassesAndMetadata();
      } else {
        throw new Error(response.message);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal membuat kelas.');
    }
  };

  const updateClass = async (id: number, data: Partial<ClassFormData>) => {
    try {
      const response = await classService.update(id, data);
      if (response.success) {
        fetchClassesAndMetadata();
      } else {
        throw new Error(response.message);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal memperbarui kelas.');
    }
  };

  const deleteClass = async (id: number) => {
    try {
      const response = await classService.delete(id);
      if (response.success) {
        fetchClassesAndMetadata();
      } else {
        throw new Error(response.message);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal menghapus kelas.');
    }
  };

  // Academic Year Operations
  const createAcademicYear = async (data: { year_name: string }) => {
    try {
      const response = await classService.createAcademicYear(data);
      if (response.success) {
        const ayRes = await classService.getAcademicYears();
        if (ayRes.success) setAcademicYears(ayRes.data);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal membuat Tahun Ajaran.');
    }
  };

  const updateAcademicYear = async (id: number, data: { status: 'active' | 'inactive' }) => {
    try {
      const response = await classService.updateAcademicYear(id, data);
      if (response.success) {
        const ayRes = await classService.getAcademicYears();
        if (ayRes.success) setAcademicYears(ayRes.data);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal memperbarui Tahun Ajaran.');
    }
  };

  const deleteAcademicYear = async (id: number) => {
    try {
      const response = await classService.deleteAcademicYear(id);
      if (response.success) {
        const ayRes = await classService.getAcademicYears();
        if (ayRes.success) setAcademicYears(ayRes.data);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal menghapus Tahun Ajaran.');
    }
  };

  // Semester Operations
  const createSemester = async (data: { semester_name: string; academic_year_id: number }) => {
    try {
      const response = await classService.createSemester(data);
      if (response.success) {
        const semRes = await classService.getSemesters();
        if (semRes.success) setSemesters(semRes.data);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal membuat Semester.');
    }
  };

  const updateSemester = async (id: number, data: { status: 'active' | 'inactive' }) => {
    try {
      const response = await classService.updateSemester(id, data);
      if (response.success) {
        const semRes = await classService.getSemesters();
        if (semRes.success) setSemesters(semRes.data);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal memperbarui Semester.');
    }
  };

  const deleteSemester = async (id: number) => {
    try {
      const response = await classService.deleteSemester(id);
      if (response.success) {
        const semRes = await classService.getSemesters();
        if (semRes.success) setSemesters(semRes.data);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal menghapus Semester.');
    }
  };

  return {
    classes,
    academicYears,
    semesters,
    loading,
    error,
    search,
    setSearch,
    refetch: fetchClassesAndMetadata,
    createClass,
    updateClass,
    deleteClass,
    createAcademicYear,
    updateAcademicYear,
    deleteAcademicYear,
    createSemester,
    updateSemester,
    deleteSemester,
  };
};
