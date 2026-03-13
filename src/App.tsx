import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppData } from './types';
import { syncData } from './utils';
import DashboardPage from './pages/DashboardPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  const [data, setData] = useState<AppData>({ members: [], entries: [], loading: true });

  useEffect(() => {
    const unsubscribe = syncData((newData) => {
      setData(newData);
    });
    return () => unsubscribe();
  }, []);

  if (data.loading) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-primary font-display font-medium animate-pulse">Carregando Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<DashboardPage data={data} />} />
      <Route path="/admin" element={<AdminPage data={data} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
