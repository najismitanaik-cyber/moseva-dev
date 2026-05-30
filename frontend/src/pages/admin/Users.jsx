import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (userSearch) params.search = userSearch;
      if (userRoleFilter) params.role = userRoleFilter;
      const res = await api.get('/admin/users', { params });
      setUsers(res.data.data.users || []);
    } catch (err) {
      console.error('Error fetching users', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, [userRoleFilter]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      await fetchUsers();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to update user role');
    }
  };

  const handleToggleUserActive = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/toggle-active`);
      await fetchUsers();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to toggle user status');
    }
  };

  const handleToggleUserVerify = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/toggle-verify`);
      await fetchUsers();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to toggle user verification');
    }
  };

  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '24px',
      padding: '2rem',
      border: '1px solid #E9D5FF',
      boxShadow: 'var(--shadow-premium)',
      textAlign: 'left'
    }} className="animate-fade-in">
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.45rem', color: '#0F172A' }}>User Registry Control</h2>
          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Complete registration databases & authentication scopes</span>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            style={{
              padding: '0.5rem 0.85rem',
              borderRadius: '8px',
              background: '#ffffff',
              border: '1px solid #CBD5E1',
              color: '#0F172A',
              fontSize: '0.8rem',
              outline: 'none',
              width: '200px'
            }}
            placeholder="Search username/email..."
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
          />
          <select 
            style={{
              padding: '0.5rem 0.85rem',
              borderRadius: '8px',
              background: '#ffffff',
              border: '1px solid #CBD5E1',
              color: '#475569',
              fontSize: '0.8rem',
              outline: 'none',
              cursor: 'pointer',
              fontWeight: '600'
            }}
            value={userRoleFilter}
            onChange={(e) => setUserRoleFilter(e.target.value)}
          >
            <option value="">All Roles</option>
            <option value="superadmin">Superadmin</option>
            <option value="admin">Admin</option>
            <option value="steward">Steward</option>
            <option value="patron">Patron (Customer)</option>
            <option value="service_partner">Service Partner (Worker)</option>
          </select>
          <button 
            style={{ padding: '0.5rem 1.25rem', fontSize: '0.8rem', background: '#7C3AED', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }} 
            onClick={fetchUsers}
          >
            Filter
          </button>
        </div>
      </div>

      {loading ? (
        <span style={{ color: '#64748B' }}>Loading accounts database...</span>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #E9D5FF', color: '#64748B' }}>
                <th style={{ padding: '1rem 0.5rem' }}>Name / Email</th>
                <th style={{ padding: '1rem 0.5rem' }}>Username</th>
                <th style={{ padding: '1rem 0.5rem' }}>System Role</th>
                <th style={{ padding: '1rem 0.5rem' }}>Verification</th>
                <th style={{ padding: '1rem 0.5rem' }}>Status</th>
                <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '2rem 0.5rem', textAlign: 'center', color: '#64748B' }}>No users found matching query.</td>
                </tr>
              ) : (
                users.map(u => (
                  <tr key={u.userId} style={{ borderBottom: '1px solid #F3E8FF' }}>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <div style={{ fontWeight: 'bold', color: '#0F172A' }}>{u.firstName || ''} {u.lastName || ''}</div>
                      <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{u.email}</span>
                    </td>
                    <td style={{ padding: '1rem 0.5rem', fontWeight: '500', color: '#7C3AED' }}>@{u.username}</td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      {u.role === 'superadmin' ? (
                        <span style={{ fontSize: '0.7rem', color: '#10B981', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '6px', fontWeight: 'bold' }}>Superadmin</span>
                      ) : (
                        <select 
                          style={{
                            padding: '0.25rem 0.5rem',
                            borderRadius: '6px',
                            background: '#ffffff',
                            border: '1px solid #CBD5E1',
                            color: '#0F172A',
                            fontSize: '0.75rem',
                            outline: 'none',
                            cursor: 'pointer',
                            fontWeight: '600'
                          }}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.userId, e.target.value)}
                        >
                          <option value="patron">Customer</option>
                          <option value="service_partner">Worker</option>
                          <option value="steward">Steward</option>
                          <option value="admin">Admin</option>
                        </select>
                      )}
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '2px 8px',
                        borderRadius: '20px',
                        fontSize: '0.65rem',
                        fontWeight: '700',
                        background: u.isVerified ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                        color: u.isVerified ? '#10B981' : '#F59E0B'
                      }}>
                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: u.isVerified ? '#10B981' : '#F59E0B' }} />
                        {u.isVerified ? 'Verified' : 'Pending Approval'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '2px 8px',
                        borderRadius: '20px',
                        fontSize: '0.65rem',
                        fontWeight: '700',
                        background: u.isActive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: u.isActive ? '#10B981' : '#EF4444'
                      }}>
                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: u.isActive ? '#10B981' : '#EF4444' }} />
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                      {u.role !== 'superadmin' ? (
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button 
                            style={{ 
                              padding: '0.35rem 0.85rem', 
                              fontSize: '0.75rem',
                              background: u.isVerified ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                              color: u.isVerified ? '#EA580C' : '#10B981',
                              border: 'none',
                              borderRadius: '8px',
                              fontWeight: '700',
                              cursor: 'pointer',
                              transition: 'background 0.2s'
                            }}
                            onClick={() => handleToggleUserVerify(u.userId)}
                          >
                            {u.isVerified ? 'Unverify' : 'Verify'}
                          </button>
                          <button 
                            style={{ 
                              padding: '0.35rem 0.85rem', 
                              fontSize: '0.75rem',
                              background: u.isActive ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                              color: u.isActive ? '#EF4444' : '#10B981',
                              border: 'none',
                              borderRadius: '8px',
                              fontWeight: '700',
                              cursor: 'pointer',
                              transition: 'background 0.2s'
                            }}
                            onClick={() => handleToggleUserActive(u.userId)}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Root Controlled</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
