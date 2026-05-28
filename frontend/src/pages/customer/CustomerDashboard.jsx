import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CustomerDashboard() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/customer/home', { replace: true });
  }, [navigate]);

  return null;
}
