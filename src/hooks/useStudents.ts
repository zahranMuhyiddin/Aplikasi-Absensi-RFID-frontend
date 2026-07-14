import { useState, useEffect, useCallback } from 'react';
import { studentService, StudentFormData } from '../services/studentService';
import { Student } from '../types';

export const useStudents = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination, filtering, searching
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalData, setTotalData] = useState<number>(0);
  const [search, setSearch] = useState<string>('');
  const [classFilter, setClassFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await studentService.getAll({
        page,
        limit,
        search: search || undefined,
        class: classFilter || undefined,
        status: statusFilter || undefined,
      });

      if (response.success) {
        setStudents(response.data);
        if (response.pagination) {
          setTotalPages(response.pagination.totalPages || 1);
          setTotalData(response.pagination.totalData || 0);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Gagal memuat data siswa.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, classFilter, statusFilter]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const createStudent = async (data: StudentFormData) => {
    try {
      const response = await studentService.create(data);
      if (response.success) {
        fetchStudents();
      } else {
        throw new Error(response.message);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal membuat siswa.');
    }
  };

  const updateStudent = async (id: number, data: Partial<StudentFormData>) => {
    try {
      const response = await studentService.update(id, data);
      if (response.success) {
        fetchStudents();
      } else {
        throw new Error(response.message);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal memperbarui siswa.');
    }
  };

  const deleteStudent = async (id: number) => {
    try {
      const response = await studentService.delete(id);
      if (response.success) {
        fetchStudents();
      } else {
        throw new Error(response.message);
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal menghapus siswa.');
    }
  };

  return {
    students,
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
    classFilter,
    setClassFilter,
    statusFilter,
    setStatusFilter,
    refetch: fetchStudents,
    createStudent,
    updateStudent,
    deleteStudent,
  };
};
