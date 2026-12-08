import React, { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weight, setWeight] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [trackingId, setTrackingId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const weightKg = Number(weight);
  const estimate = weightKg >= 0.1 && weightKg <= 30
    ? Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1)) : null;

  useEffect(() => {
    const controller = new AbortController();
    api('/hubs', { signal: controller.signal })
      .then(setHubs)
      .catch(() => { if (!controller.signal.aborted) setError('Unable to load origin hubs.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  async function book(event) {
    event.preventDefault();
    setError('');
    setTrackingId('');
    setBusy(true);
    try {
      const parcel = await api('/parcels', {
        method: 'POST', token, body: { originHubId, destinationCity, weightKg, serviceType },
      });
      setTrackingId(parcel.trackingId);
    } catch (failure) {
      if (failure.status === 401) logout();
      else setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="form-page">
      <div className="page-heading">
        <h1>Book a parcel</h1>
        <p>Choose a hub, destination and delivery service.</p>
      </div>
      <div className="work-layout">
        <div className="panel">
          <h2>Parcel details</h2>
          <form onSubmit={book}>
            <label>Origin hub<select value={originHubId} onChange={(event) => setOriginHubId(event.target.value)} required>
              <option value="">{loading ? 'Loading hubs…' : 'Choose a hub'}</option>
              {hubs.map((hub) => <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>{hub.name}{!hub.isOperational && ' (closed)'}</option>)}
            </select></label>
            <label>Destination city<input value={destinationCity} onChange={(event) => setDestinationCity(event.target.value)} required /></label>
            <label>Weight (kg)<input type="number" min="0.1" max="30" step="any" value={weight} onChange={(event) => setWeight(event.target.value)} required /></label>
            <label>Service<select value={serviceType} onChange={(event) => setServiceType(event.target.value)}>
              <option value="standard">Standard</option><option value="express">Express</option>
            </select></label>
            {error && <p role="alert" className="error">{error}</p>}
            <button className="primary" disabled={busy || loading || !originHubId}>{busy ? 'Booking…' : 'Book parcel'}</button>
            {trackingId && <p role="status" className="confirmation">Booking confirmed. Tracking ID <strong>{trackingId}</strong></p>}
          </form>
        </div>
        <aside className="panel summary" aria-label="Booking summary">
          <h2>Booking summary</h2>
          <output className="estimate">Estimated charge: ₹{estimate ?? '—'}</output>
          <p>{weight ? `${weight} kg · ${serviceType === 'express' ? 'Express' : 'Standard'}` : 'Enter the parcel weight to see your estimate.'}</p>
        </aside>
      </div>
    </section>
  );
}
