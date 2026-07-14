import React from 'react';
import { useNotifications } from '../hooks/useNotifications';
import {
  Bell,
  Check,
  CheckSquare,
  AlertCircle,
  Clock,
  Sparkles,
  Info,
} from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const { notifications, unreadCount, loading, error, markAsRead, markAllAsRead } = useNotifications();

  return (
    <div className="space-y-6">
      {/* Banner Card */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-pink-600 bg-pink-50 px-2.5 py-1 rounded-full text-xs font-semibold w-max">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pusat Informasi Sistem</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight font-sans">Pusat Notifikasi & Broadcast</h1>
          <p className="text-slate-500 text-sm max-w-xl">
            Pantau rincian kejadian sistem kritis, deteksi IoT offline, anomali kartu tidak dikenal, serta pengumuman siaran langsung dari administrator sekolah.
          </p>
        </div>

        {unreadCount > 0 && (
          <div>
            <button
              onClick={markAllAsRead}
              className="flex items-center space-x-2 bg-pink-50 hover:bg-pink-100 text-pink-600 font-bold text-xs px-4 py-3 rounded-2xl transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Tandai Semua Dibaca</span>
            </button>
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden p-6">
        {loading ? (
          <div className="py-24 text-center">
            <span className="inline-block w-8 h-8 border-4 border-pink-600 border-t-transparent rounded-full animate-spin"></span>
            <p className="text-slate-400 text-xs font-semibold mt-3">Sinkronisasi info sistem...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center max-w-md mx-auto space-y-3">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <h3 className="font-bold text-slate-800 text-sm">Gagal Sinkronisasi Notifikasi</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{error}</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-24 text-center max-w-sm mx-auto space-y-4">
            <Bell className="w-12 h-12 text-slate-300 mx-auto" />
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Tidak Ada Notifikasi Baru</h3>
              <p className="text-xs text-slate-500 leading-relaxed mt-1">
                Sistem Anda berjalan normal. Semua pengumuman dan alarm telemetri IoT telah diselesaikan.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 max-w-4xl">
            <div className="flex items-center justify-between border-b border-slate-50 pb-4">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Kotak Masuk Notifikasi ({unreadCount} Belum Dibaca)</h2>
            </div>

            <div className="divide-y divide-slate-100">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`py-4 flex items-start justify-between gap-4 transition-all group ${
                    !notif.read ? 'bg-pink-50/10 -mx-4 px-4 rounded-2xl border border-pink-50/20' : ''
                  }`}
                >
                  <div className="flex items-start space-x-3.5">
                    {/* Icon based on status or type */}
                    <div className={`p-2.5 rounded-xl ${
                      notif.title.toLowerCase().includes('offline') || notif.title.toLowerCase().includes('error') || notif.title.toLowerCase().includes('kritis')
                        ? 'bg-rose-50 text-rose-500'
                        : 'bg-indigo-50 text-indigo-500'
                    }`}>
                      <Bell className="w-4 h-4" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <h4 className={`text-xs font-bold ${!notif.read ? 'text-slate-800' : 'text-slate-600'}`}>
                          {notif.title}
                        </h4>
                        {!notif.read && (
                          <span className="w-1.5 h-1.5 bg-pink-500 rounded-full"></span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">{notif.message}</p>
                      <div className="flex items-center space-x-1.5 text-[10px] font-semibold text-slate-400 pt-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{new Date(notif.created_at).toLocaleString('id-ID')}</span>
                      </div>
                    </div>
                  </div>

                  {!notif.read && (
                    <button
                      onClick={() => markAsRead(notif.id)}
                      className="p-1.5 hover:bg-emerald-50 text-slate-300 hover:text-emerald-500 rounded-lg transition-colors cursor-pointer"
                      title="Tandai telah dibaca"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
