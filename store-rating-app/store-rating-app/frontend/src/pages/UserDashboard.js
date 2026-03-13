import React, { useState, useEffect, useCallback } from 'react';
import { storesAPI, ratingsAPI, usersAPI } from '../utils/api';
import { StarDisplay, StarPicker } from '../components/StarRating';
import { validate } from '../utils/validators';

function RatingModal({ store, onClose, onSuccess }) {
  const [rating, setRating] = useState(store.userRating || 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!rating) { setError('Please select a rating'); return; }
    setLoading(true);
    try {
      await ratingsAPI.submit({ storeId: store.id, value: rating });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">{store.userRating ? 'Update' : 'Submit'} Rating</div>
        <div style={{ marginBottom: '1rem', color: '#555' }}><strong>{store.name}</strong></div>
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ marginBottom: '0.5rem', fontSize: '0.9rem', color: '#666' }}>Select your rating:</div>
          <StarPicker value={rating} onChange={setRating} />
          {rating > 0 && <div style={{ marginTop: '0.5rem', color: '#f39c12', fontWeight: 600 }}>{rating} / 5</div>}
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Rating'}
          </button>
        </div>
      </div>
    </div>
  );
}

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

export default function UserDashboard() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState({ name: '', address: '' });
  const [selectedStore, setSelectedStore] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadStores = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await storesAPI.getAll(params);
      setStores(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStores(); }, [loadStores]);

  const handleSearch = () => loadStores({ name: search.name, address: search.address });

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-title">Browse Stores</div>
          <div className="page-subtitle">Find and rate stores on the platform</div>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => setShowPasswordModal(true)}>🔒 Change Password</button>
      </div>

      <div className="filter-row">
        <div className="filter-input">
          <input className="form-input" placeholder="Search by store name..." value={search.name}
            onChange={e => setSearch({ ...search, name: e.target.value })} />
        </div>
        <div className="filter-input">
          <input className="form-input" placeholder="Search by address..." value={search.address}
            onChange={e => setSearch({ ...search, address: e.target.value })} />
        </div>
        <button className="btn btn-primary" onClick={handleSearch}>Search</button>
        <button className="btn btn-secondary" onClick={() => { setSearch({ name: '', address: '' }); loadStores(); }}>Clear</button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#999' }}>Loading stores...</div>
      ) : (
        <div className="stores-grid">
          {stores.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', color: '#999' }}>No stores found</div>
          ) : stores.map(store => (
            <div key={store.id} className="store-card">
              <div className="store-name">{store.name}</div>
              <div className="store-address">📍 {store.address}</div>
              <div className="store-rating-row">
                <StarDisplay value={store.averageRating || 0} />
                <span className="rating-avg">{store.averageRating != null ? store.averageRating : '—'}</span>
                <span className="rating-count">({store.totalRatings} ratings)</span>
              </div>
              {store.userRating && (
                <div className="store-user-rating">
                  Your rating: <strong>⭐ {store.userRating}/5</strong>
                </div>
              )}
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setSelectedStore(store)}
              >
                {store.userRating ? '✏️ Modify Rating' : '⭐ Rate Store'}
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedStore && (
        <RatingModal
          store={selectedStore}
          onClose={() => setSelectedStore(null)}
          onSuccess={() => { setSelectedStore(null); loadStores(); }}
        />
      )}
      {showPasswordModal && (
        <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />
      )}
    </div>
  );
}
