import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import ParcelCard from '../components/ParcelCard';

const statuses = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const controller = new AbortController();
    api('/parcels/my', { token, signal: controller.signal })
      .then(setParcels)
      .catch((failure) => {
        if (controller.signal.aborted) return;
        if (failure.status === 401) {
          logout();
          navigate('/', { replace: true });
        } else setError('Unable to load your parcels. Please try again.');
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token, logout, navigate]);

  async function cancel(trackingId) {
    setActionError('');
    try {
      const updated = await api(`/parcels/${encodeURIComponent(trackingId)}/cancel`, { method: 'PATCH', token });
      setParcels((current) => current.map((parcel) => parcel.trackingId === trackingId ? updated : parcel));
    } catch (failure) {
      if (failure.status === 401) logout();
      else setActionError(failure.message);
    }
  }

  const visible = parcels.filter((parcel) => filter === 'all' || parcel.status === filter);
  return (
    <section>
      <div className="page-heading">
        <h1>My parcels</h1>
        <Link className="primary" to="/book">Book a parcel</Link>
      </div>
      <label className="filter">Status<select value={filter} onChange={(event) => setFilter(event.target.value)}>
        <option value="all">All</option>
        {statuses.map((status) => <option key={status} value={status}>{status.replaceAll('-', ' ')}</option>)}
      </select></label>
      {loading && <p role="status">Loading your parcels…</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {actionError && <p role="alert" className="error">{actionError}</p>}
      {!loading && !error && (visible.length
        ? <div className="parcel-grid">{visible.map((parcel) => <ParcelCard key={parcel.trackingId} {...parcel} onCancel={cancel} />)}</div>
        : <p className="panel">{filter === 'all' ? 'You have no parcels yet.' : 'No parcels match this status.'}</p>)}
    </section>
  );
}
