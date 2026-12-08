import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function update(event) {
    event.preventDefault();
    const { trackingId, status } = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const parcel = await api(`/parcels/${encodeURIComponent(trackingId.trim())}/status`, {
        token, method: 'PATCH', body: { status },
      });
      setMessage(`Updated ${parcel.trackingId} to ${parcel.status.replaceAll('-', ' ')}.`);
    } catch (failure) {
      if (failure.status === 401) logout();
      else setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="form-page">
      <h1>Agent panel</h1>
      <div className="panel">
        <h2>Update parcel status</h2>
        <form onSubmit={update}>
          <label>Tracking ID<input name="trackingId" required /></label>
          <label>New status<select name="status">
            <option value="in-transit">In transit</option>
            <option value="out-for-delivery">Out for delivery</option>
            <option value="delivered">Delivered</option>
          </select></label>
          <button className="primary" disabled={busy}>{busy ? 'Updating…' : 'Update status'}</button>
          {error && <p role="alert" className="error">{error}</p>}
          {message && <p role="status" className="confirmation">{message}</p>}
        </form>
      </div>
    </section>
  );
}
