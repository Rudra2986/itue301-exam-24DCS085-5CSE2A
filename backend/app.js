import { randomUUID } from 'node:crypto';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import NodeCache from 'node-cache';
import { Customer, Hub, Parcel, progress } from './models/index.js';
import requestLogger from './middleware/requestLogger.js';
import authGuard from './middleware/authGuard.js';
import authorize from './middleware/authorize.js';
import validateParcel from './middleware/validateParcel.js';
import parcelEvents from './events/parcelEvents.js';

const app = express();
const api = express.Router();
const cache = new NodeCache({ stdTTL: 60 });
const hubKey = 'hubs:all';
let hubRevision = 0;
const fail = (res, status, message) => res.status(status).json({ success: false, message });

app.use(requestLogger);
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());

api.post('/auth/register', async (req, res) => {
  const { name, email, password, phone } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string'
      || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      || typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72
      || (phone !== undefined && typeof phone !== 'string')) {
    return fail(res, 400, 'Provide a name, valid email and a password of at least 8 characters and at most 72 bytes.');
  }
  const account = await Customer.create({ name, email, password: await bcrypt.hash(password, 10), phone });
  res.status(201).json({ id: account.id, name: account.name, email: account.email, role: account.role });
});

api.post('/auth/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string' || Buffer.byteLength(password) > 72) {
    return fail(res, 400, 'Provide a valid email and password.');
  }
  const account = await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!account || !await bcrypt.compare(password, account.password)) {
    return fail(res, 401, 'Invalid email or password.');
  }
  const customer = { id: account.id, name: account.name, email: account.email, role: account.role };
  const token = jwt.sign({ id: account.id, role: account.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ customer, token, role: account.role });
});

api.get('/hubs', async (_req, res) => {
  const cached = cache.get(hubKey);
  if (cached) return res.set('X-Cache', 'HIT').json(cached);
  const revision = hubRevision;
  const hubs = await Hub.find().sort({ name: 1 }).lean();
  if (revision === hubRevision) cache.set(hubKey, hubs);
  res.set('X-Cache', 'MISS').json(hubs);
});

api.patch('/hubs/:id', authGuard, authorize('agent'), async (req, res) => {
  const hub = await Hub.findByIdAndUpdate(req.params.id, [
    { $set: { isOperational: { $not: ['$isOperational'] } } },
  ], { returnDocument: 'after', updatePipeline: true });
  if (!hub) return fail(res, 404, 'Hub not found.');
  hubRevision += 1;
  cache.del(hubKey);
  res.json(hub);
});

api.post('/parcels', authGuard, authorize('customer'), validateParcel, async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;
  const hub = await Hub.findById(originHubId);
  if (!hub?.isOperational) return fail(res, 400, 'Choose an operational origin hub.');
  const customer = await Customer.findById(req.user.id);
  if (!customer) return fail(res, 401, 'Account no longer exists.');
  const charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
  const parcel = await Parcel.create({
    originHubId, destinationCity, weightKg, serviceType, charge,
    customerId: customer.id, trackingId: `SP-${randomUUID().toUpperCase()}`,
  });
  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId, destinationCity: parcel.destinationCity, email: customer.email,
  });
  res.status(201).json(parcel);
});

api.get('/parcels/my', authGuard, authorize('customer'), async (req, res) => {
  res.json(await Parcel.find({ customerId: req.user.id }).sort({ createdAt: -1 }).populate('originHubId', 'name city'));
});

api.patch('/parcels/:id/cancel', authGuard, async (req, res) => {
  const parcel = await Parcel.findOne({ trackingId: req.params.id });
  if (!parcel) return fail(res, 404, 'Parcel not found.');
  if (String(parcel.customerId) !== req.user.id) return fail(res, 403, 'Only the owner can cancel this parcel.');
  const updated = await Parcel.findOneAndUpdate(
    { _id: parcel.id, customerId: req.user.id, status: 'booked' },
    { $set: { status: 'cancelled' } },
    { returnDocument: 'after', runValidators: true },
  ).populate('originHubId', 'name city');
  if (!updated) return fail(res, 400, 'Only booked parcels can be cancelled.');
  res.json(updated);
});

api.patch('/parcels/:id/status', authGuard, authorize('agent'), async (req, res) => {
  const parcel = await Parcel.findOne({ trackingId: req.params.id });
  if (!parcel) return fail(res, 404, 'Parcel not found.');
  const current = progress.indexOf(parcel.status);
  const nextStatus = req.body?.status;
  if (current < 0 || current === progress.length - 1 || nextStatus !== progress[current + 1]) {
    return fail(res, 400, 'Choose the next status in the delivery sequence.');
  }
  const updated = await Parcel.findOneAndUpdate(
    { _id: parcel.id, status: parcel.status },
    { $set: { status: nextStatus } },
    { returnDocument: 'after', runValidators: true },
  );
  if (!updated) return fail(res, 400, 'The parcel status changed. Check it and retry.');
  res.json(updated);
});

app.use('/api/v1', api);
app.use((_req, res) => fail(res, 404, 'Route not found.'));
app.use((error, _req, res, _next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false, message: 'Validation failed.',
      errors: Object.values(error.errors).map(({ message }) => message),
    });
  }
  if (error.code === 11000) return fail(res, 409, 'That value is already in use.');
  if (error.name === 'CastError') return fail(res, 400, 'Invalid ID or field value.');
  if (error.type === 'entity.parse.failed') return fail(res, 400, 'Invalid JSON body.');
  if (error.status === 413) return fail(res, 413, 'Request body is too large.');
  console.error(error);
  fail(res, 500, 'An unexpected server error occurred.');
});

export default app;
