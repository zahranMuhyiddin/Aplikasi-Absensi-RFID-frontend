import { useState, useEffect, useCallback } from 'react';
import {
  dashboardService,
  DashboardSummary,
  DashboardStatistics,
  DashboardChartItem,
  RecentAttendanceItem,
  DeviceStatusItem,
} from '../services/dashboardService';
import { getSocket } from '../socket/socket';

export const useDashboard = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [statistics, setStatistics] = useState<DashboardStatistics | null>(null);
  const [chartData, setChartData] = useState<DashboardChartItem[]>([]);
  const [recentAttendance, setRecentAttendance] = useState<RecentAttendanceItem[]>([]);
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatusItem[]>([]);
  
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [chartType, setChartType] = useState<'daily' | 'weekly' | 'monthly' | 'semester'>('daily');

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryRes, statsRes, chartRes, recentRes, devicesRes] = await Promise.all([
        dashboardService.getSummary().catch((err) => {
          console.error('Error fetching summary:', err);
          return { success: false, data: null };
        }),
        dashboardService.getStatistics().catch((err) => {
          console.error('Error fetching statistics:', err);
          return { success: false, data: null };
        }),
        dashboardService.getChart(chartType).catch((err) => {
          console.error('Error fetching chart:', err);
          return { success: false, data: [] };
        }),
        dashboardService.getRecent().catch((err) => {
          console.error('Error fetching recent attendance:', err);
          return { success: false, data: [] };
        }),
        dashboardService.getDeviceStatus().catch((err) => {
          console.error('Error fetching device status:', err);
          return { success: false, data: [] };
        }),
      ]);

      if (summaryRes.success && summaryRes.data) {
        setSummary(summaryRes.data);
      }
      if (statsRes.success && statsRes.data) {
        setStatistics(statsRes.data);
      }
      if (chartRes.success && chartRes.data) {
        setChartData(chartRes.data);
      }
      if (recentRes.success && recentRes.data) {
        setRecentAttendance(recentRes.data);
      }
      if (devicesRes.success && devicesRes.data) {
        setDeviceStatus(devicesRes.data);
      }
    } catch (err: any) {
      setError(err.message || 'Gagal memuat data dashboard.');
    } finally {
      setLoading(false);
    }
  }, [chartType]);

  // Fetch chart only when chart type changes
  const fetchChartOnly = useCallback(async (type: 'daily' | 'weekly' | 'monthly' | 'semester') => {
    try {
      const chartRes = await dashboardService.getChart(type);
      if (chartRes.success && chartRes.data) {
        setChartData(chartRes.data);
      }
    } catch (err) {
      console.error('Failed to update chart type:', err);
    }
  }, []);

  const handleChartTypeChange = (type: 'daily' | 'weekly' | 'monthly' | 'semester') => {
    setChartType(type);
    fetchChartOnly(type);
  };

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Socket.IO Integration for Realtime Updates
  useEffect(() => {
    const socket = getSocket();

    // 1. Dashboard summary & counter updates
    const onDashboardUpdate = (data: Partial<DashboardSummary>) => {
      console.log('Realtime socket event received: dashboard:update', data);
      setSummary((prev) => {
        if (!prev) return null;
        return { ...prev, ...data };
      });
    };

    // 2. New attendance logs
    const onAttendanceNew = (newScan: RecentAttendanceItem) => {
      console.log('Realtime socket event received: attendance:new', newScan);
      // Prepend to recent list and limit to 10 items
      setRecentAttendance((prev) => {
        const updated = [newScan, ...prev];
        return updated.slice(0, 10);
      });

      // Increment today's counters
      setSummary((prev) => {
        if (!prev) return null;
        const isLate = newScan.status === 'late';
        return {
          ...prev,
          todayAttendance: prev.todayAttendance + 1,
          todayLate: isLate ? prev.todayLate + 1 : prev.todayLate,
          todayAbsent: prev.todayAbsent > 0 && newScan.status !== 'absent' ? prev.todayAbsent - 1 : prev.todayAbsent,
        };
      });
    };

    // 3. Reader state updates (online/offline)
    const onReaderUpdate = (updatedDevice: { device: string; status: 'online' | 'offline' | 'maintenance'; lastHeartbeat: string }) => {
      console.log('Realtime socket event received: reader:update', updatedDevice);
      setDeviceStatus((prev) => {
        const exists = prev.some((d) => d.device === updatedDevice.device);
        if (exists) {
          return prev.map((d) => (d.device === updatedDevice.device ? { ...d, ...updatedDevice } : d));
        } else {
          return [...prev, updatedDevice];
        }
      });

      // Sync summary reader counts
      setSummary((prev) => {
        if (!prev) return null;
        // Re-calculate online/offline reader devices if possible, or increment/decrement
        return prev; // Fallback to initial API counts
      });
    };

    const onReaderOnline = (deviceData: { device: string; lastHeartbeat: string }) => {
      onReaderUpdate({ device: deviceData.device, status: 'online', lastHeartbeat: deviceData.lastHeartbeat });
    };

    const onReaderOffline = (deviceData: { device: string; lastHeartbeat: string }) => {
      onReaderUpdate({ device: deviceData.device, status: 'offline', lastHeartbeat: deviceData.lastHeartbeat });
    };

    // Listen to events
    socket.on('dashboard:update', onDashboardUpdate);
    socket.on('attendance:new', onAttendanceNew);
    socket.on('reader:online', onReaderOnline);
    socket.on('reader:offline', onReaderOffline);
    socket.on('reader:update', onReaderUpdate);

    return () => {
      socket.off('dashboard:update', onDashboardUpdate);
      socket.off('attendance:new', onAttendanceNew);
      socket.off('reader:online', onReaderOnline);
      socket.off('reader:offline', onReaderOffline);
      socket.off('reader:update', onReaderUpdate);
    };
  }, []);

  return {
    summary,
    statistics,
    chartData,
    recentAttendance,
    deviceStatus,
    loading,
    error,
    chartType,
    setChartType: handleChartTypeChange,
    refetch: fetchDashboardData,
  };
};
