import React from 'react';
import { useMonitoring } from '../hooks/useMonitoring';
import {
  Activity,
  Cpu,
  Wifi,
  Database,
  Radio,
  Clock,
  RefreshCw,
  AlertCircle,
  HelpCircle,
  Zap,
} from 'lucide-react';

export const MonitoringPage: React.FC = () => {
  const { devices, readers, loading, error, refetch } = useMonitoring();

  const getSignalStrength = (rssi?: number) => {
    if (rssi === undefined) return 'Tidak Ada Sinyal';
    if (rssi >= -50) return 'Sangat Kuat';
    if (rssi >= -70) return 'Baik';
    if (rssi >= -85) return 'Cukup';
    return 'Lemah';
  };

  const getSignalColor = (rssi?: number) => {
    if (rssi === undefined) return 'text-slate-300';
    if (rssi >= -60) return 'text-emerald-500';
    if (rssi >= -80) return 'text-amber-500';
    return 'text-rose-500';
  };

  return (
    <div className="space-y-6">
      {/* Banner Card */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full text-xs font-semibold w-max">
            <Zap className="w-3.5 h-3.5 animate-pulse" />
            <span>IoT Live Telemetri</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">Monitoring Perangkat IoT (ESP32)</h1>
          <p className="text-slate-500 text-sm max-w-xl">
            Pantau status koneksi perangkat keras secara realtime. Deteksi perangkat luring, cek kualitas sinyal Wi-Fi, sisa memori, serta log heartbeat otomatis.
          </p>
        </div>

        <div>
          <button
            onClick={refetch}
            className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-3 rounded-2xl transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Segarkan Status</span>
          </button>
        </div>
      </div>

      {loading && devices.length === 0 ? (
        <div className="py-24 text-center">
          <span className="inline-block w-8 h-8 border-4 border-rose-600 border-t-transparent rounded-full animate-spin"></span>
          <p className="text-slate-400 text-xs font-semibold mt-3">Menghubungkan ke broker telemetri...</p>
        </div>
      ) : error ? (
        <div className="py-16 text-center max-w-md mx-auto space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h3 className="font-bold text-slate-800 text-sm">Gagal Sinkronisasi Telemetri</h3>
          <p className="text-xs text-slate-500 leading-relaxed">{error}</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Section 1: Connected Reader Nodes */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Node Pembaca RFID Pasif ({readers.length})</h2>
            
            {readers.length === 0 ? (
              <div className="bg-white border border-slate-100 p-8 rounded-3xl text-center text-xs text-slate-400 font-medium">
                Tidak ada reader terdaftar yang terdeteksi di server database.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {readers.map((reader) => (
                  <div
                    key={reader.id}
                    className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs relative overflow-hidden group hover:border-slate-200 transition-all"
                  >
                    {/* Status Top Strip */}
                    <div className={`absolute top-0 inset-x-0 h-1.5 ${
                      reader.status === 'online' ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}></div>

                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-800">{reader.device_name}</p>
                        <p className="text-[11px] text-slate-400 font-medium">Lokasi: {reader.location}</p>
                      </div>

                      <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        reader.status === 'online'
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          : 'bg-rose-50 text-rose-600 border border-rose-100'
                      }`}>
                        <span className={`w-1 h-1 rounded-full ${reader.status === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
                        <span>{reader.status}</span>
                      </span>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-50 space-y-2 text-[11px] font-semibold text-slate-500">
                      {/* IP & MAC */}
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Alamat IP / MAC</span>
                        <span className="font-mono text-slate-700">
                          {reader.ip_address || '192.168.1.10'} / {reader.mac_address || '00:00:00:00:00:00'}
                        </span>
                      </div>

                      {/* Firmware Version */}
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Versi Firmware</span>
                        <span className="text-slate-700 font-mono">{reader.firmware_version || 'v1.4.2'}</span>
                      </div>

                      {/* WiFi Signal */}
                      {reader.status === 'online' && (
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Sinyal Wi-Fi ({reader.wifi_ssid || 'School_IOT'})</span>
                          <span className="flex items-center space-x-1">
                            <Wifi className={`w-3.5 h-3.5 ${getSignalColor(reader.rssi || -60)}`} />
                            <span className="text-slate-700">{getSignalStrength(reader.rssi || -60)} ({reader.rssi || -60} dBm)</span>
                          </span>
                        </div>
                      )}

                      {/* Last Heartbeat */}
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Heartbeat Terakhir</span>
                        <span className="flex items-center space-x-1 text-slate-700 font-medium">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {reader.last_heartbeat ? new Date(reader.last_heartbeat).toLocaleTimeString('id-ID') : 'Belum Ada'}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 2: General IoT Controller Devices */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-sans">Perangkat Sistem Controller ({devices.length})</h2>
            
            {devices.length === 0 ? (
              <div className="bg-white border border-slate-100 p-8 rounded-3xl text-center text-xs text-slate-400 font-medium">
                Tidak ada controller sistem lain yang terdaftar.
              </div>
            ) : (
              <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/50">
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Controller</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tipe Hardware</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lokasi</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                        <th className="py-4 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Aktivitas Terakhir</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {devices.map((dev) => (
                        <tr key={dev.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6 font-bold text-xs text-slate-800">
                            {dev.device_name}
                          </td>
                          <td className="py-4 px-6 text-xs font-mono font-bold text-slate-500 uppercase">
                            {dev.device_type}
                          </td>
                          <td className="py-4 px-6 text-xs text-slate-500">
                            {dev.location}
                          </td>
                          <td className="py-4 px-6">
                            <span className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                              dev.status === 'online'
                                ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                : dev.status === 'offline'
                                ? 'bg-rose-50 text-rose-600 border-rose-100'
                                : 'bg-slate-50 text-slate-400 border-slate-200'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${dev.status === 'online' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                              <span>{dev.status}</span>
                            </span>
                          </td>
                          <td className="py-4 px-6 text-xs text-slate-400">
                            {dev.last_heartbeat ? new Date(dev.last_heartbeat).toLocaleString('id-ID') : 'Belum Aktif'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
