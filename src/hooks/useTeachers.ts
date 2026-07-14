import { useState, useEffect, useCallback } from 'react';
import { teacherService, TeacherFormData } from '../services/teacherService';
import { Teacher } from '../types';

export const useTeachers = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination & Filtering
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalData, setTotalData] = useState<number>(0);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const fetchTeachers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await teacherService.getAll({
        page,
        limit,
        search: search || undefined,
        status: statusFilter || undefined,
      });

      if (response.success) {
        setTeachers(response.data);
        if (response.pagination) {
          setTotalPages(response.pagination.totalPages || 1);
          setTotalData(response.pagination.totalData || 0);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Gagal memuat data guru.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter]);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  const createTeacher = async (data: TeacherFormData) => {
    try {
      const response = await teacherService.create(data);
      if (response.success) {
        fetchTeachers();
      } else {
        throw new Error(response.message);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal membuat guru.');
    }
  };

  const updateTeacher = async (id: number, data: Partial<TeacherFormData>) => {
    try {
      const response = await teacherService.update(id, data);
      if (response.success) {
        fetchTeachers();
      } else {
        throw new Error(response.message);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal memperbarui guru.');
    }
  };

  const deleteTeacher = async (id: number) => {
    try {
      const response = await teacherService.delete(id);
      if (response.success) {
        fetchTeachers();
      } else {
        throw new Error(response.message);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal menghapus guru.');
    }
  };

  return {
    teachers,
    loading,
    error,
    page,
    setPage,
    limit,
    setLimit,
    totalPages,
    totalData,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    refetch: fetchTeachers,
    createTeacher,
    updateTeacher,
    deleteTeacher,
  };
};
