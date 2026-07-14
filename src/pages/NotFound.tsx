import React from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowLeft } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-6 bg-white border border-slate-100 rounded-3xl shadow-xs space-y-6">
      <div className="bg-slate-50 p-4 rounded-full text-slate-500 ring-8 ring-slate-50">
        <Search className="w-12 h-12" />
      </div>
      <div className="space-y-2 max-w-md">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Halaman Tidak Ditemukan (404)</h1>
        <p className="text-slate-500 text-sm leading-relaxed">
          Maaf, halaman yang Anda cari tidak dapat ditemukan atau telah dipindahkan ke alamat lain. Periksa kembali alamat URL Anda.
        </p>
      </div>
      <Link
        to="/dashboard"
        className="flex items-center space-x-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-all shadow-md shadow-slate-950/10 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Dashboard</span>
      </Link>
    </div>
  );
};
