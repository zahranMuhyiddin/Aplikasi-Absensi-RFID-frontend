import { useState, useEffect, useCallback } from 'react';
import { monitoringService, DeviceInfo } from '../services/monitoringService';
import { ReaderDevice } from '../types';
import { getSocket } from '../socket/socket';

export const useMonitoring = () => {
  const [devices, setDevices] = useState<DeviceInfo[]>([]);
  const [readers, setReaders] = useState<ReaderDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMonitoringData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [devRes, readRes] = await Promise.all([
        monitoringService.getDevices().catch((err) => {
          console.error('Error fetching monitoring devices:', err);
          return { success: false, data: [] };
        }),
        monitoringService.getReaders().catch((err) => {
          console.error('Error fetching monitoring readers:', err);
          return { success: false, data: [] };
        }),
      ]);

      if (devRes.success) {
        setDevices(devRes.data);
      }
      if (readRes.success) {
        setReaders(readRes.data);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Gagal memuat status perangkat.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMonitoringData();
  }, [fetchMonitoringData]);

  // Handle live updates from Socket.IO
  useEffect(() => {
    const socket = getSocket();

    // Helper to update a device or reader status live
    const handleDeviceStateChange = (deviceId: string | number, isOnline: boolean, timestamp?: string) => {
      setDevices((prev) =>
        prev.map((dev) => {
          if (dev.id.toString() === deviceId.toString() || dev.device_name === deviceId) {
            return {
              ...dev,
              status: isOnline ? 'online' : 'offline',
              last_heartbeat: timestamp || new Date().toISOString(),
            };
          }
          return dev;
        })
      );
    };

    const handleReaderStateChange = (readerId: string | number, isOnline: boolean, timestamp?: string) => {
      setReaders((prev) =>
        prev.map((reader) => {
          if (reader.id.toString() === readerId.toString() || reader.device_name === readerId) {
            return {
              ...reader,
              status: isOnline ? 'online' : 'offline',
              last_heartbeat: timestamp || new Date().toISOString(),
            };
          }
          return reader;
        })
      );
    };

    // Socket Event Handlers
    // 1. device:online
    const onDeviceOnline = (data: { id?: string | number; device_name?: string; device?: string; lastHeartbeat?: string; timestamp?: string }) => {
      console.log('Realtime socket event: device:online', data);
      const nameOrId = data.id || data.device_name || data.device || '';
      const time = data.lastHeartbeat || data.timestamp || new Date().toISOString();
      if (nameOrId) {
        handleDeviceStateChange(nameOrId, true, time);
        handleReaderStateChange(nameOrId, true, time);
      }
    };

    // 2. device:offline
    const onDeviceOffline = (data: { id?: string | number; device_name?: string; device?: string; lastHeartbeat?: string; timestamp?: string }) => {
      console.log('Realtime socket event: device:offline', data);
      const nameOrId = data.id || data.device_name || data.device || '';
      const time = data.lastHeartbeat || data.timestamp || new Date().toISOString();
      if (nameOrId) {
        handleDeviceStateChange(nameOrId, false, time);
        handleReaderStateChange(nameOrId, false, time);
      }
    };

    // 3. reader:online (from dashboard listeners compatibility)
    const onReaderOnline = (data: { device: string; lastHeartbeat: string }) => {
      console.log('Realtime socket event: reader:online', data);
      handleDeviceStateChange(data.device, true, data.lastHeartbeat);
      handleReaderStateChange(data.device, true, data.lastHeartbeat);
    };

    // 4. reader:offline (from dashboard listeners compatibility)
    const onReaderOffline = (data: { device: string; lastHeartbeat: string }) => {
      console.log('Realtime socket event: reader:offline', data);
      handleDeviceStateChange(data.device, false, data.lastHeartbeat);
      handleReaderStateChange(data.device, false, data.lastHeartbeat);
    };

    socket.on('device:online', onDeviceOnline);
    socket.on('device:offline', onDeviceOffline);
    socket.on('reader:online', onReaderOnline);
    socket.on('reader:offline', onReaderOffline);

    return () => {
      socket.off('device:online', onDeviceOnline);
      socket.off('device:offline', onDeviceOffline);
      socket.off('reader:online', onReaderOnline);
      socket.off('reader:offline', onReaderOffline);
    };
  }, []);

  return {
    devices,
    readers,
    loading,
    error,
    refetch: fetchMonitoringData,
  };
};
