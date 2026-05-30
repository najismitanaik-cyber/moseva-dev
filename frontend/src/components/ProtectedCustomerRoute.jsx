import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

/**
 * Route wrapper that checks for authentication and customer (patron) role before rendering children
 */
export default function ProtectedCustomerRoute({ children }) {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const user = useSelector((state) => state.auth.user);
  const role = user?.role;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role !== 'patron') {
    return <Navigate to="/access-denied" replace />;
  }

  return children;
}
