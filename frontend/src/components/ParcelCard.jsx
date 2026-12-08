import React from 'react';

const statusColors = {
  booked: { backgroundColor: '#fff0df', color: '#a34208' },
  'in-transit': { backgroundColor: '#fae2cb', color: '#843102' },
  'out-for-delivery': { backgroundColor: '#f4d0ad', color: '#6e2a04' },
  delivered: { backgroundColor: '#eeeee8', color: '#242723' },
  cancelled: { backgroundColor: '#f0efe9', color: '#5d6058' },
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel, onSelect, selected }) {
  return (
    <article className="parcel-card" data-selected={selected}>
      <div className="parcel-identity">
        <div className="eyebrow">Destination</div>
        <div className="card-top">
          <h2>{destinationCity}</h2>
          <span className="status" style={statusColors[status]}>{status.replaceAll('-', ' ')}</span>
        </div>
        <p className="tracking">{trackingId}</p>
      </div>
      <dl className="details">
        <div><dt>Weight</dt><dd>{weightKg} kg</dd></div>
        <div><dt>Service</dt><dd>{serviceType === 'express' ? <span className="express">EXPRESS</span> : 'Standard'}</dd></div>
        <div><dt>Charge</dt><dd>₹{charge}</dd></div>
      </dl>
      <div className="parcel-actions">
        <button className="secondary" aria-label={`View journey to ${destinationCity}`}
          aria-pressed={selected} onClick={() => onSelect(trackingId)}>
          {selected ? 'Journey selected' : 'View journey'}
        </button>
        {status === 'booked' && <button className="text-button" onClick={() => onCancel(trackingId)}>Cancel</button>}
      </div>
    </article>
  );
}
