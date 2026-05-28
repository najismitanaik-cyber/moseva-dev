import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function WorkerDashboard() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/worker/dashboard', { replace: true });
  }, [navigate]);

  return null;
}
