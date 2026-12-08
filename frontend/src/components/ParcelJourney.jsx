import React from 'react';

export const deliveryStages = [
  ['booked', 'Booked'],
  ['in-transit', 'In transit'],
  ['out-for-delivery', 'Out for delivery'],
  ['delivered', 'Delivered'],
];

export default function ParcelJourney({ parcel }) {
  const stage = deliveryStages.findIndex(([value]) => value === parcel.status);
  const origin = parcel.originHubId?.city ?? 'Origin hub';

  return (
    <section className="journey" aria-label="Selected parcel journey">
      <div className="journey-details">
        <div className="eyebrow">Selected parcel</div>
        <h2>{parcel.destinationCity}</h2>
        <span className={`status status-${parcel.status}`}>{parcel.status.replaceAll('-', ' ')}</span>
        <dl className="journey-data">
          <div><dt>Tracking ID</dt><dd className="tracking">{parcel.trackingId}</dd></div>
          <div><dt>Origin hub</dt><dd>{parcel.originHubId?.name ?? origin}</dd></div>
        </dl>
      </div>
      <div className="journey-route">
        <div className="journey-heading">
          <h3>Delivery journey</h3>
          <p>Based on recorded parcel status</p>
        </div>
        <div className="journey-endpoints">
          <div><span>Origin</span><strong>{origin}</strong></div>
          <div><span>Destination</span><strong>{parcel.destinationCity}</strong></div>
        </div>
        {stage < 0 ? (
          <p className="journey-cancelled">This booking was cancelled.</p>
        ) : (
          <ol className="journey-steps" aria-label="Delivery progress">
            {deliveryStages.map(([value, label], index) => (
              <li key={value} data-reached={index <= stage} aria-current={index === stage ? 'step' : undefined}>
                <span className="journey-dot" aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
