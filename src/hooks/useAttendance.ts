import { useState, useEffect, useCallback } from 'react';
import { attendanceService } from '../services/attendanceService';
import { Attendance } from '../types';
import { getSocket } from '../socket/socket';

export const useAttendance = () => {
  const [todayAttendance, setTodayAttendance] = useState<Attendance[]>([]);
  const [historyAttendance, setHistoryAttendance] = useState<Attendance[]>([]);
  const [todayPagination, setTodayPagination] = useState({ page: 1, totalPages: 1, totalData: 0 });
  const [historyPagination, setHistoryPagination] = useState({ page: 1, totalPages: 1, totalData: 0 });

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters for Today
  const [todaySearch, setTodaySearch] = useState('');
  const [todayClassId, setTodayClassId] = useState<string>('');
  const [todayStatus, setTodayStatus] = useState<string>('');
  const [todayPage, setTodayPage] = useState(1);

  // Filters for History
  const [historySearch, setHistorySearch] = useState('');
  const [historyClassId, setHistoryClassId] = useState<string>('');
  const [historyStatus, setHistoryStatus] = useState<string>('');
  const [historyStartDate, setHistoryStartDate] = useState('');
  const [historyEndDate, setHistoryEndDate] = useState('');
  const [historyPage, setHistoryPage] = useState(1);

  const fetchToday = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await attendanceService.getToday({
        page: todayPage,
        limit: 15,
        search: todaySearch || undefined,
        status: todayStatus || undefined,
        class_id: todayClassId || undefined,
      });
      if (res.success) {
        setTodayAttendance(res.data);
        if (res.pagination) {
          setTodayPagination({
            page: res.pagination.page,
            totalPages: res.pagination.totalPages,
            totalData: res.pagination.totalData,
          });
        }
      } else {
        setError(res.message || 'Gagal memuat absensi hari ini');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Terjadi kesalahan saat memuat absensi.');
    } finally {
      setLoading(false);
    }
  }, [todayPage, todaySearch, todayClassId, todayStatus]);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await attendanceService.getHistory({
        page: historyPage,
        limit: 15,
        search: historySearch || undefined,
        status: historyStatus || undefined,
        class_id: historyClassId || undefined,
        start_date: historyStartDate || undefined,
        end_date: historyEndDate || undefined,
      });
      if (res.success) {
        setHistoryAttendance(res.data);
        if (res.pagination) {
          setHistoryPagination({
            page: res.pagination.page,
            totalPages: res.pagination.totalPages,
            totalData: res.pagination.totalData,
          });
        }
      } else {
        setError(res.message || 'Gagal memuat riwayat absensi');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Terjadi kesalahan saat memuat riwayat.');
    } finally {
      setLoading(false);
    }
  }, [historyPage, historySearch, historyClassId, historyStatus, historyStartDate, historyEndDate]);

  // Handle Fetching
  useEffect(() => {
    fetchToday();
  }, [fetchToday]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Realtime Socket.IO Updates
  useEffect(() => {
    const socket = getSocket();

    const onAttendanceNew = (newRecord: Attendance) => {
      console.log('Realtime attendance:new received:', newRecord);
      
      // Update Today list if appropriate
      setTodayAttendance((prev) => {
        // Prevent duplicate logs in state
        const exists = prev.some((item) => item.id === newRecord.id);
        if (exists) {
          return prev.map((item) => (item.id === newRecord.id ? { ...item, ...newRecord } : item));
        }
        return [newRecord, ...prev];
      });

      // Update History list too
      setHistoryAttendance((prev) => {
        const exists = prev.some((item) => item.id === newRecord.id);
        if (exists) {
          return prev.map((item) => (item.id === newRecord.id ? { ...item, ...newRecord } : item));
        }
        return [newRecord, ...prev];
      });
    };

    const onAttendanceUpdate = (updatedRecord: Attendance) => {
      console.log('Realtime attendance:update received:', updatedRecord);

      const updater = (prevList: Attendance[]) =>
        prevList.map((item) => (item.id === updatedRecord.id ? { ...item, ...updatedRecord } : item));

      setTodayAttendance(updater);
      setHistoryAttendance(updater);
    };

    socket.on('attendance:new', onAttendanceNew);
    socket.on('attendance:update', onAttendanceUpdate);

    return () => {
      socket.off('attendance:new', onAttendanceNew);
      socket.off('attendance:update', onAttendanceUpdate);
    };
  }, []);

  return {
    todayAttendance,
    historyAttendance,
    todayPagination,
    historyPagination,
    loading,
    error,
    
    // Today Filters
    todaySearch,
    setTodaySearch,
    todayClassId,
    setTodayClassId,
    todayStatus,
    setTodayStatus,
    todayPage,
    setTodayPage,
    refetchToday: fetchToday,

    // History Filters
    historySearch,
    setHistorySearch,
    historyClassId,
    setHistoryClassId,
    historyStatus,
    setHistoryStatus,
    historyStartDate,
    setHistoryStartDate,
    historyEndDate,
    setHistoryEndDate,
    historyPage,
    setHistoryPage,
    refetchHistory: fetchHistory,
  };
};
