import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function ProtectedRoute({ role, children }) {
  const session = useAuth();
  if (!session.token) return <Navigate to="/" replace />;
  if (role && session.role !== role) return <Navigate to="/my-parcels" replace />;
  return children;
}
