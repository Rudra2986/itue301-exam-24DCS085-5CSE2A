import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function LoginPage() {
  const [registering, setRegistering] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      if (registering) await api('/auth/register', { method: 'POST', body });
      const session = await api('/auth/login', { method: 'POST', body });
      login(session);
      navigate(session.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-layout">
      <section className="login-intro">
        <h1>Book and track parcels</h1>
        <p className="intro-summary">Choose a hub and delivery service, then follow your parcel from booking to delivery.</p>
        <dl className="login-notes">
          <dt>Customers</dt><dd>Book shipments and check their progress in My parcels.</dd>
          <dt>Delivery agents</dt><dd>Use your agent account to update parcel status.</dd>
        </dl>
      </section>
      <section className="panel">
        <h2>{registering ? 'Create your account' : 'Sign in'}</h2>
        <form onSubmit={submit}>
          {registering && <label>Name<input name="name" autoComplete="name" required /></label>}
          <label>Email<input type="email" name="email" autoComplete="email" required /></label>
          <label>Password<input type="password" name="password" minLength={registering ? 8 : undefined}
            autoComplete={registering ? 'new-password' : 'current-password'} required /></label>
          {error && <p role="alert" className="error">{error}</p>}
          <button disabled={busy} className="primary">{busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}</button>
        </form>
        <button type="button" className="text-button" disabled={busy}
          onClick={() => { setRegistering(!registering); setError(''); }}>
          {registering ? 'Back to sign in' : 'Create a customer account'}
        </button>
      </section>
    </div>
  );
}
