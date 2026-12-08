import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import './styles.css';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <NavBar />
      <main className="container">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
          <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
          <Route path="/agent" element={<ProtectedRoute role="agent"><Suspense fallback={<p role="status">Loading agent tools…</p>}><AgentPanel /></Suspense></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </AuthProvider>
  </BrowserRouter>,
);
