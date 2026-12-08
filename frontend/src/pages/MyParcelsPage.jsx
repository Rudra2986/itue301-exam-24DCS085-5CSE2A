import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import ParcelCard from '../components/ParcelCard';
import ParcelJourney from '../components/ParcelJourney';

const statuses = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);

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

  const search = query.trim().toLowerCase();
  const visible = parcels.filter((parcel) => {
    const matchesStatus = filter === 'all' || parcel.status === filter;
    const matchesSearch = parcel.trackingId.toLowerCase().includes(search)
      || parcel.destinationCity.toLowerCase().includes(search);
    return matchesStatus && matchesSearch;
  });
  const selected = visible.find((parcel) => parcel.trackingId === selectedId)
    ?? visible.find((parcel) => parcel.status !== 'cancelled')
    ?? visible[0];
  return (
    <section>
      <div className="page-heading heading-with-action">
        <div>
          <h1>My parcels</h1>
          <p>Track your deliveries and manage booked parcels.</p>
        </div>
        <Link className="primary" to="/book">Book a parcel</Link>
      </div>
      {!loading && !error && selected && <ParcelJourney parcel={selected} />}
      <div className="parcel-toolbar">
        <label className="parcel-search">
          Find a parcel
          <input type="search" value={query} placeholder="Tracking ID or destination"
            onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label className="filter">Status<select value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option value="all">All</option>
          {statuses.map((status) => <option key={status} value={status}>{status.replaceAll('-', ' ')}</option>)}
        </select></label>
        {!loading && !error && <p className="result-count">{visible.length} of {parcels.length} parcels</p>}
      </div>
      {loading && <p role="status">Loading your parcels…</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {actionError && <p role="alert" className="error">{actionError}</p>}
      {!loading && !error && (visible.length
        ? <div className="parcel-grid">
            {visible.map((parcel) => (
              <ParcelCard key={parcel.trackingId} {...parcel} onCancel={cancel}
                onSelect={setSelectedId} selected={parcel.trackingId === selected.trackingId} />
            ))}
          </div>
        : <p className="panel">{parcels.length ? 'No parcels match your filters.' : 'You have no parcels yet.'}</p>)}
    </section>
  );
}
