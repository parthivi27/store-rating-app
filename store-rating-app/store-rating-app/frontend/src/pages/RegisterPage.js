import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/api';
import { validate } from '../utils/validators';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(['name', 'email', 'address', 'password'], form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    setApiError('');
    try {
      await authAPI.register(form);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="alert alert-success">✅ Registration successful! Redirecting to login...</div>
      </div>
    </div>
  );

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-title">Create Account</div>
        <div className="auth-subtitle">Join the Store Rating Platform</div>
        {apiError && <div className="alert alert-error">{apiError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className={`form-input${errors.name ? ' error' : ''}`} value={form.name} onChange={handleChange('name')} placeholder="Min 20, Max 60 characters" />
            {errors.name && <div className="form-error">{errors.name}</div>}
            <div className="form-hint">{form.name.length}/60 characters (min 20)</div>
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" className={`form-input${errors.email ? ' error' : ''}`} value={form.email} onChange={handleChange('email')} placeholder="you@example.com" />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <textarea className={`form-input${errors.address ? ' error' : ''}`} value={form.address} onChange={handleChange('address')} rows={3} placeholder="Your address (max 400 characters)" />
            {errors.address && <div className="form-error">{errors.address}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" className={`form-input${errors.password ? ' error' : ''}`} value={form.password} onChange={handleChange('password')} placeholder="8-16 chars, uppercase + special char" />
            {errors.password && <div className="form-error">{errors.password}</div>}
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        <div className="auth-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
