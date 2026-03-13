import React, { useState, useEffect, useCallback } from 'react';
import { dashboardAPI, usersAPI, storesAPI } from '../utils/api';
import SortableTable from '../components/SortableTable';
import { validate } from '../utils/validators';

const roleLabels = { admin: 'Admin', user: 'User', store_owner: 'Store Owner' };

function RoleBadge({ role }) {
  return <span className={`badge badge-${role}`}>{roleLabels[role] || role}</span>;
}

function StatCard({ value, label }) {
  return (
    <div className="stat-card">
      <div className="stat-value">{value ?? '—'}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function AddUserModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'user' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(['name', 'email', 'address', 'password'], form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await usersAPI.create(form);
      onSuccess();
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Add New User</div>
        {apiError && <div className="alert alert-error">{apiError}</div>}
        <form onSubmit={handleSubmit}>
          {[
            { field: 'name', label: 'Full Name', placeholder: 'Min 20, Max 60 characters' },
            { field: 'email', label: 'Email', type: 'email', placeholder: 'email@example.com' },
            { field: 'address', label: 'Address', placeholder: 'Max 400 characters' },
            { field: 'password', label: 'Password', type: 'password', placeholder: '8-16 chars, uppercase + special char' },
          ].map(({ field, label, type = 'text', placeholder }) => (
            <div className="form-group" key={field}>
              <label className="form-label">{label}</label>
              <input type={type} className={`form-input${errors[field] ? ' error' : ''}`}
                value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })}
                placeholder={placeholder} />
              {errors[field] && <div className="form-error">{errors[field]}</div>}
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="filter-select" style={{ width: '100%' }} value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="user">Normal User</option>
              <option value="admin">Administrator</option>
              <option value="store_owner">Store Owner</option>
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddStoreModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [owners, setOwners] = useState([]);

  useEffect(() => {
    usersAPI.getAll({ role: 'store_owner' }).then(({ data }) => setOwners(data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name || form.name.length < 20 || form.name.length > 60) errs.name = 'Name must be 20-60 characters';
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email';
    if (!form.address || form.address.length > 400) errs.address = 'Address required (max 400 chars)';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await storesAPI.create({ ...form, ownerId: form.ownerId || null });
      onSuccess();
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to create store');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Add New Store</div>
        {apiError && <div className="alert alert-error">{apiError}</div>}
        <form onSubmit={handleSubmit}>
          {[
            { field: 'name', label: 'Store Name', placeholder: 'Min 20, Max 60 characters' },
            { field: 'email', label: 'Store Email', type: 'email', placeholder: 'store@example.com' },
            { field: 'address', label: 'Address', placeholder: 'Max 400 characters' },
          ].map(({ field, label, type = 'text', placeholder }) => (
            <div className="form-group" key={field}>
              <label className="form-label">{label}</label>
              <input type={type} className={`form-input${errors[field] ? ' error' : ''}`}
                value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })}
                placeholder={placeholder} />
              {errors[field] && <div className="form-error">{errors[field]}</div>}
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">Store Owner (optional)</label>
            <select className="filter-select" style={{ width: '100%' }} value={form.ownerId} onChange={e => setForm({ ...form, ownerId: e.target.value })}>
              <option value="">No owner</option>
              {owners.map(o => <option key={o.id} value={o.id}>{o.name} ({o.email})</option>)}
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Store'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UserDetailModal({ userId, onClose }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    usersAPI.getOne(userId).then(({ data }) => setUser(data)).catch(() => {});
  }, [userId]);

  if (!user) return <div className="modal-overlay"><div className="modal">Loading...</div></div>;

  const stores = user.stores || [];
  const avgRating = stores.reduce((sum, s) => {
    const sRatings = s.ratings || [];
    const sAvg = sRatings.length ? sRatings.reduce((a, r) => a + r.value, 0) / sRatings.length : 0;
    return sum + sAvg;
  }, 0) / (stores.length || 1);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">User Details</div>
        <div style={{ display: 'grid', gap: '0.8rem' }}>
          <div><strong>Name:</strong> {user.name}</div>
          <div><strong>Email:</strong> {user.email}</div>
          <div><strong>Address:</strong> {user.address}</div>
          <div><strong>Role:</strong> <RoleBadge role={user.role} /></div>
          {user.role === 'store_owner' && stores.length > 0 && (
            <div><strong>Store Rating:</strong> ⭐ {avgRating.toFixed(1)}</div>
          )}
        </div>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddStore, setShowAddStore] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);

  const loadStats = useCallback(() => dashboardAPI.getStats().then(({ data }) => setStats(data)), []);
  const loadUsers = useCallback(() => usersAPI.getAll(filters).then(({ data }) => setUsers(data)), [filters]);
  const loadStores = useCallback(() => storesAPI.getAll(filters).then(({ data }) => setStores(data)), [filters]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { if (tab === 'users') loadUsers(); }, [tab, loadUsers]);
  useEffect(() => { if (tab === 'stores') loadStores(); }, [tab, loadStores]);

  const userColumns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    { key: 'role', label: 'Role', render: (v) => <RoleBadge role={v} /> },
  ];

  const storeColumns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    { key: 'averageRating', label: 'Rating', render: (v) => v != null ? `⭐ ${v}` : '—' },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Admin Dashboard</div>
        <div className="page-subtitle">Manage users, stores, and platform data</div>
      </div>

      <div className="tab-nav">
        {[['overview', '📊 Overview'], ['users', '👥 Users'], ['stores', '🏪 Stores']].map(([key, label]) => (
          <button key={key} className={`tab-btn${tab === key ? ' active' : ''}`} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="stats-grid">
          <StatCard value={stats?.totalUsers} label="Total Users" />
          <StatCard value={stats?.totalStores} label="Total Stores" />
          <StatCard value={stats?.totalRatings} label="Total Ratings" />
        </div>
      )}

      {tab === 'users' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div className="card-title" style={{ margin: 0 }}>All Users</div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowAddUser(true)}>+ Add User</button>
          </div>
          <div className="filter-row">
            {['name', 'email', 'address'].map(f => (
              <div key={f} className="filter-input">
                <input className="form-input" placeholder={`Filter by ${f}`} value={filters[f]}
                  onChange={e => setFilters({ ...filters, [f]: e.target.value })} />
              </div>
            ))}
            <select className="filter-select" value={filters.role} onChange={e => setFilters({ ...filters, role: e.target.value })}>
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
              <option value="store_owner">Store Owner</option>
            </select>
            <button className="btn btn-primary btn-sm" onClick={loadUsers}>Search</button>
          </div>
          <SortableTable columns={userColumns} data={users} onRowClick={row => setSelectedUserId(row.id)} />
        </div>
      )}

      {tab === 'stores' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div className="card-title" style={{ margin: 0 }}>All Stores</div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowAddStore(true)}>+ Add Store</button>
          </div>
          <div className="filter-row">
            {['name', 'email', 'address'].map(f => (
              <div key={f} className="filter-input">
                <input className="form-input" placeholder={`Filter by ${f}`} value={filters[f]}
                  onChange={e => setFilters({ ...filters, [f]: e.target.value })} />
              </div>
            ))}
            <button className="btn btn-primary btn-sm" onClick={loadStores}>Search</button>
          </div>
          <SortableTable columns={storeColumns} data={stores} />
        </div>
      )}

      {showAddUser && (
        <AddUserModal onClose={() => setShowAddUser(false)} onSuccess={() => { setShowAddUser(false); loadStats(); loadUsers(); }} />
      )}
      {showAddStore && (
        <AddStoreModal onClose={() => setShowAddStore(false)} onSuccess={() => { setShowAddStore(false); loadStats(); loadStores(); }} />
      )}
      {selectedUserId && (
        <UserDetailModal userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
      )}
    </div>
  );
}
