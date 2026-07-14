import { useState, useEffect, useCallback } from 'react';
import { subjectService, SubjectFormData } from '../services/subjectService';
import { Subject } from '../types';

export const useSubjects = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await subjectService.getAll({ search: search || undefined });
      if (response.success) {
        setSubjects(response.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Gagal memuat data mata pelajaran.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  const createSubject = async (data: SubjectFormData) => {
    try {
      const response = await subjectService.create(data);
      if (response.success) {
        fetchSubjects();
      } else {
        throw new Error(response.message);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal membuat mata pelajaran.');
    }
  };

  const updateSubject = async (id: number, data: Partial<SubjectFormData>) => {
    try {
      const response = await subjectService.update(id, data);
      if (response.success) {
        fetchSubjects();
      } else {
        throw new Error(response.message);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal memperbarui mata pelajaran.');
    }
  };

  const deleteSubject = async (id: number) => {
    try {
      const response = await subjectService.delete(id);
      if (response.success) {
        fetchSubjects();
      } else {
        throw new Error(response.message);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal menghapus mata pelajaran.');
    }
  };

  return {
    subjects,
    loading,
    error,
    search,
    setSearch,
    refetch: fetchSubjects,
    createSubject,
    updateSubject,
    deleteSubject,
  };
};
