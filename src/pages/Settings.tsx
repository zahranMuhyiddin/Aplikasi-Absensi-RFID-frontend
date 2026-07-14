import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { settingsService } from '../services/settingsService';
import { SystemSettings } from '../types';
import {
  Settings,
  School,
  Clock,
  Database,
  Lock,
  Cpu,
  Save,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  FileDown,
  ChevronRight,
  Eye,
  EyeOff,
  User,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, changePassword } = useAuth();
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [settingsSuccess, setSettingsSuccess] = useState<string | null>(null);

  // Change Password Form State
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // Load settings on mount
  const fetchSettings = async () => {
    setLoading(true);
    setSettingsError(null);
    try {
      const res = await settingsService.getSettings();
      if (res.success) {
        setSettings(res.data);
      } else {
        setSettingsError(res.message || 'Gagal memuat pengaturan sistem.');
      }
    } catch (err: any) {
      console.error(err);
      setSettingsError(err.message || 'Gagal menyinkronkan pengaturan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Update Settings Handler
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSavingSettings(true);
    setSettingsError(null);
    setSettingsSuccess(null);

    try {
      const res = await settingsService.updateSettings(settings);
      if (res.success) {
        setSettingsSuccess(res.message || 'Pengaturan berhasil diperbarui!');
        // Clear success message after 4 seconds
        setTimeout(() => setSettingsSuccess(null), 4000);
      } else {
        setSettingsError(res.message || 'Gagal memperbarui pengaturan.');
      }
    } catch (err: any) {
      console.error(err);
      setSettingsError(err.message || 'Gagal memperbarui pengaturan.');
    } finally {
      setSavingSettings(false);
    }
  };

  // Change Password Handler
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!oldPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      setPasswordError('Seluruh kolom password wajib diisi.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Konfirmasi password baru tidak cocok.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('Password baru minimal harus 6 karakter.');
      return;
    }

    setPasswordLoading(true);
    try {
      await changePassword({
        old_password: oldPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setPasswordSuccess('Password berhasil diubah!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(null), 4000);
    } catch (err: any) {
      console.error(err);
      setPasswordError(err.message || 'Gagal mengubah password. Periksa kembali password lama Anda.');
    } finally {
      setPasswordLoading(false);
    }
  };

  // Trigger Database Backup
  const handleBackupDatabase = async () => {
    setBackingUp(true);
    setSettingsSuccess(null);
    setSettingsError(null);

    try {
      const res = await settingsService.backupDatabase();
      if (res.success) {
        setSettingsSuccess(res.message || 'Cadangan database berhasil dibuat.');
        
        // Dynamic client-side download fallback for backup file
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings || {}, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", `iot_db_backup_${new Date().toISOString().slice(0, 10)}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();

        setTimeout(() => setSettingsSuccess(null), 4000);
      } else {
        setSettingsError(res.message || 'Gagal melakukan backup database.');
      }
    } catch (err: any) {
      console.error(err);
      setSettingsError(err.message || 'Terjadi kesalahan sistem saat membackup database.');
    } finally {
      setBackingUp(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-slate-600 bg-slate-50 px-2.5 py-1 rounded-full text-xs font-semibold w-max">
            <Settings className="w-3.5 h-3.5 animate-spin-slow" />
            <span>Konfigurasi Administrasi</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight font-sans">Pengaturan Sistem</h1>
          <p className="text-slate-500 text-sm max-w-xl">
            Atur parameter operasional absensi RFID sekolah, kebijakan keterlambatan, interval heartbeat IoT, ubah sandi keamanan, atau unduh cadangan basis data sekolah secara mandiri.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="py-24 text-center">
          <span className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></span>
          <p className="text-slate-400 text-xs font-semibold mt-3">Sinkronisasi parameter sistem...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Configuration Panels */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleSaveSettings} className="space-y-6">
              {/* Card 1: School Profile & Identity */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex items-center space-x-3 pb-3 border-b border-slate-50">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                    <School className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-800">Identitas & Profil Sekolah</h2>
                    <p className="text-[11px] text-slate-400">Biodata penamaan sekolah dan pembagian zona waktu sistem.</p>
                  </div>
                </div>

                {settingsError && (
                  <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-2xl flex items-start space-x-2 text-xs text-rose-600 font-semibold leading-relaxed">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{settingsError}</span>
                  </div>
                )}

                {settingsSuccess && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start space-x-2 text-xs text-emerald-600 font-semibold leading-relaxed animate-fade-in">
                    <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{settingsSuccess}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* School Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="schoolName" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Nama Instansi Sekolah
                    </label>
                    <input
                      id="schoolName"
                      type="text"
                      required
                      value={settings?.school_name || ''}
                      onChange={(e) => setSettings(prev => prev ? { ...prev, school_name: e.target.value } : null)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-semibold placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all focus:ring-4 focus:ring-indigo-100"
                      placeholder="Contoh: SDN Nusantara Utama"
                    />
                  </div>

                  {/* Timezone */}
                  <div className="space-y-1.5">
                    <label htmlFor="timezone" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Zona Waktu Server
                    </label>
                    <select
                      id="timezone"
                      value={settings?.timezone || 'Asia/Jakarta'}
                      onChange={(e) => setSettings(prev => prev ? { ...prev, timezone: e.target.value } : null)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-semibold focus:outline-none focus:border-indigo-600 focus:bg-white transition-all focus:ring-4 focus:ring-indigo-100 cursor-pointer"
                    >
                      <option value="Asia/Jakarta">WIB - Asia/Jakarta (GMT+7)</option>
                      <option value="Asia/Makassar">WITA - Asia/Makassar (GMT+8)</option>
                      <option value="Asia/Jayapura">WIT - Asia/Jayapura (GMT+9)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Card 2: Attendance Threshold Config */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex items-center space-x-3 pb-3 border-b border-slate-50">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-800">Aturan & Kebijakan Jam Absensi</h2>
                    <p className="text-[11px] text-slate-400">Atur rentang jam kehadiran harian dan batas toleransi terlambat siswa.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Start Attendance */}
                  <div className="space-y-1.5">
                    <label htmlFor="startTime" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Mulai Absensi Masuk
                    </label>
                    <input
                      id="startTime"
                      type="time"
                      required
                      value={settings?.attendance_start || ''}
                      onChange={(e) => setSettings(prev => prev ? { ...prev, attendance_start: e.target.value } : null)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-semibold focus:outline-none focus:border-indigo-600 focus:bg-white transition-all focus:ring-4 focus:ring-indigo-100"
                    />
                  </div>

                  {/* End Attendance */}
                  <div className="space-y-1.5">
                    <label htmlFor="endTime" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Batas Akhir Absensi
                    </label>
                    <input
                      id="endTime"
                      type="time"
                      required
                      value={settings?.attendance_end || ''}
                      onChange={(e) => setSettings(prev => prev ? { ...prev, attendance_end: e.target.value } : null)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-semibold focus:outline-none focus:border-indigo-600 focus:bg-white transition-all focus:ring-4 focus:ring-indigo-100"
                    />
                  </div>

                  {/* Late Tolerance */}
                  <div className="space-y-1.5">
                    <label htmlFor="lateTolerance" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Toleransi Terlambat
                    </label>
                    <div className="relative">
                      <input
                        id="lateTolerance"
                        type="number"
                        min="0"
                        max="120"
                        required
                        value={settings?.late_tolerance || 0}
                        onChange={(e) => setSettings(prev => prev ? { ...prev, late_tolerance: parseInt(e.target.value, 10) } : null)}
                        className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-semibold focus:outline-none focus:border-indigo-600 focus:bg-white transition-all focus:ring-4 focus:ring-indigo-100"
                      />
                      <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs text-slate-400 font-bold pointer-events-none">
                        Menit
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: IoT Controller Config */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex items-center space-x-3 pb-3 border-b border-slate-50">
                  <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-800">Sinkronisasi Perangkat Keras IoT</h2>
                    <p className="text-[11px] text-slate-400">Atur performa komunikasi broker dengan mikrokontroler ESP32.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Heartbeat Interval */}
                  <div className="space-y-1.5">
                    <label htmlFor="heartbeatInterval" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Jeda Heartbeat Telemetri (ESP32)
                    </label>
                    <div className="relative">
                      <input
                        id="heartbeatInterval"
                        type="number"
                        min="5"
                        max="300"
                        required
                        value={settings?.heartbeat_interval || 0}
                        onChange={(e) => setSettings(prev => prev ? { ...prev, heartbeat_interval: parseInt(e.target.value, 10) } : null)}
                        className="w-full pl-4 pr-14 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-semibold focus:outline-none focus:border-indigo-600 focus:bg-white transition-all focus:ring-4 focus:ring-indigo-100"
                      />
                      <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs text-slate-400 font-bold pointer-events-none">
                        Detik
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed pt-0.5">
                      Direkomendasikan 30 detik untuk menghindari overload bandwidth jaringan WiFi sekolah.
                    </p>
                  </div>
                </div>
              </div>

              {/* Submit Settings Button */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs px-6 py-3.5 rounded-2xl transition-all cursor-pointer shadow-lg shadow-indigo-600/15"
                >
                  {savingSettings ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Menyimpan Perubahan...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Simpan Pengaturan</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Sidebar Settings Panels (Backup & Password) */}
          <div className="space-y-6">
            {/* Database & Cloud Control Panel */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center space-x-3 pb-3 border-b border-slate-50">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-800">Cadangan & Perawatan</h2>
                  <p className="text-[11px] text-slate-400">Pemeliharaan integritas basis data sekolah.</p>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-slate-500 text-xs leading-relaxed">
                  Lakukan pengunduhan cadangan data absensi, master rfid, kelas, siswa, serta guru untuk cadangan offline berkala.
                </p>

                <button
                  type="button"
                  onClick={handleBackupDatabase}
                  disabled={backingUp}
                  className="w-full flex items-center justify-center space-x-2 border border-slate-200 hover:border-amber-500 hover:bg-amber-50 text-slate-700 hover:text-amber-700 font-bold text-xs py-3.5 px-4 rounded-xl transition-all cursor-pointer disabled:opacity-50"
                >
                  {backingUp ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Mengekspor Berkas Cadangan...</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-4.5 h-4.5" />
                      <span>Ekspor Backup SQLite</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Profile Info & Security Change Password */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center space-x-3 pb-3 border-b border-slate-50">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-800">Keamanan & Ubah Sandi</h2>
                  <p className="text-[11px] text-slate-400">Perbarui kunci rahasia akun login Anda.</p>
                </div>
              </div>

              {/* User Session Metadata */}
              {user && (
                <div className="bg-slate-50 p-3.5 rounded-2xl flex items-center space-x-3 text-xs">
                  <div className="bg-white p-2 border border-slate-100 rounded-xl">
                    <User className="w-4 h-4 text-slate-400" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-700 leading-tight">{user.full_name}</p>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">{user.role}</p>
                  </div>
                </div>
              )}

              {passwordError && (
                <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-2xl flex items-start space-x-2 text-xs text-rose-600 font-semibold leading-relaxed animate-shake">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{passwordError}</span>
                </div>
              )}

              {passwordSuccess && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start space-x-2 text-xs text-emerald-600 font-semibold leading-relaxed animate-fade-in">
                  <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-3.5">
                {/* Old Password */}
                <div className="space-y-1.5">
                  <label htmlFor="oldPass" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Sandi Lama Akun
                  </label>
                  <div className="relative">
                    <input
                      id="oldPass"
                      type={showOldPass ? 'text' : 'password'}
                      required
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-semibold placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all focus:ring-4 focus:ring-indigo-100"
                      placeholder="Masukkan sandi saat ini"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOldPass(!showOldPass)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showOldPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div className="space-y-1.5">
                  <label htmlFor="newPass" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Sandi Baru
                  </label>
                  <div className="relative">
                    <input
                      id="newPass"
                      type={showNewPass ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-semibold placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all focus:ring-4 focus:ring-indigo-100"
                      placeholder="Minimal 6 karakter"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label htmlFor="confirmPass" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Konfirmasi Sandi Baru
                  </label>
                  <div className="relative">
                    <input
                      id="confirmPass"
                      type={showConfirmPass ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-semibold placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all focus:ring-4 focus:ring-indigo-100"
                      placeholder="Ulangi sandi baru"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Submit Change Password Button */}
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="w-full flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs py-3 rounded-xl transition-all cursor-pointer shadow-md shadow-indigo-600/10"
                >
                  {passwordLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Menyimpan Sandi...</span>
                    </>
                  ) : (
                    <span>Perbarui Kata Sandi</span>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
