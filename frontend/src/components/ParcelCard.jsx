import React from 'react';

const statusColors = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <article className="parcel-card">
      <div className="card-top">
        <h2>{destinationCity}</h2>
        <span className={`status ${statusColors[status]}`}>{status.replaceAll('-', ' ')}</span>
      </div>
      <p className="tracking">{trackingId}</p>
      <dl className="details">
        <div><dt>Weight</dt><dd>{weightKg} kg</dd></div>
        <div><dt>Service</dt><dd>{serviceType === 'express' ? <span className="express">EXPRESS</span> : 'Standard'}</dd></div>
        <div><dt>Charge</dt><dd>₹{charge}</dd></div>
      </dl>
      {status === 'booked' && <button className="secondary" onClick={() => onCancel(trackingId)}>Cancel</button>}
    </article>
  );
}
