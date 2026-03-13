import React, { useState, useEffect } from 'react';
import { storesAPI, usersAPI } from '../utils/api';
import SortableTable from '../components/SortableTable';
import { StarDisplay } from '../components/StarRating';
import { validate } from '../utils/validators';

function ChangePasswordModal({ onClose }) {
  const [form, setForm] = useState({ password: '' });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(['password'], form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await usersAPI.updatePassword({ password: form.password });
      setSuccess(true);
      setTimeout(onClose, 1500);
    } catch {
      setErrors({ password: 'Failed to update password' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Change Password</div>
        {success && <div className="alert alert-success">Password updated successfully!</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input type="password" className={`form-input${errors.password ? ' error' : ''}`}
              value={form.password} onChange={e => setForm({ password: e.target.value })}
              placeholder="8-16 chars, uppercase + special char" />
            {errors.password && <div className="form-error">{errors.password}</div>}
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function StoreOwnerDashboard() {
  const [data, setData] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storesAPI.getDashboard()
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  const raterColumns = [
    { key: 'userName', label: 'Customer Name' },
    { key: 'userEmail', label: 'Email' },
    { key: 'rating', label: 'Rating', render: (v) => `⭐ ${v}/5` },
    { key: 'submittedAt', label: 'Submitted', render: (v) => new Date(v).toLocaleDateString() },
  ];

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading...</div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-title">Store Dashboard</div>
          <div className="page-subtitle">Monitor your store's ratings and customers</div>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => setShowPasswordModal(true)}>🔒 Change Password</button>
      </div>

      {!data?.store ? (
        <div className="card">
          <p style={{ color: '#666' }}>No store assigned to your account yet. Please contact an administrator.</p>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div style={{ marginBottom: '0.5rem' }}>
                <StarDisplay value={data.averageRating || 0} size="1.6rem" />
              </div>
              <div className="stat-value">{data.averageRating != null ? data.averageRating : '—'}</div>
              <div className="stat-label">Average Rating</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{data.raters?.length || 0}</div>
              <div className="stat-label">Total Ratings</div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Store Information</div>
            <div style={{ display: 'grid', gap: '0.5rem', color: '#555' }}>
              <div><strong>Name:</strong> {data.store.name}</div>
              <div><strong>Address:</strong> {data.store.address}</div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Customer Ratings ({data.raters?.length || 0})</div>
            <SortableTable columns={raterColumns} data={data.raters || []} />
          </div>
        </>
      )}

      {showPasswordModal && <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />}
    </div>
  );
}
