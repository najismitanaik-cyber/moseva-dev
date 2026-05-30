import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

/**
 * Route wrapper that checks for authentication and worker (service_partner) role before rendering children
 */
export default function ProtectedWorkerRoute({ children }) {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const user = useSelector((state) => state.auth.user);
  const role = user?.role;
  const isVerified = user?.isVerified;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role !== 'service_partner' || !isVerified) {
    return <Navigate to="/access-denied" replace />;
  }

  return children;
}
