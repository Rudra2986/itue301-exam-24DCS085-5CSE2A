import { setTimeout } from 'node:timers/promises';
import parcelEvents from '../events/parcelEvents.js';

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} ${trackingId}`);
    await setTimeout(2000);
    console.log(`[NOTIFY] done ${new Date().toISOString()} ${trackingId} ${destinationCity}`);
  } catch (error) {
    console.error('[NOTIFY] failed', error.message);
  }
});
