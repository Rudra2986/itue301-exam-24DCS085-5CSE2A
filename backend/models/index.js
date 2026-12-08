import mongoose from 'mongoose';

const { Schema, model } = mongoose;
export const services = ['standard', 'express'];
export const progress = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export const Customer = model('Customer', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  phone: String,
  role: { type: String, enum: ['customer', 'agent', 'admin'], default: 'customer' },
}, { timestamps: true, collection: 'Customer' }));

export const Hub = model('Hub', new Schema({
  name: { type: String, required: true },
  city: { type: String, required: true },
  pincode: { type: String, required: true, match: /^\d{6}$/ },
  isOperational: { type: Boolean, default: true },
}, { timestamps: true, collection: 'Hub' }));

const parcelSchema = new Schema({
  trackingId: { type: String, required: true, unique: true },
  customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  originHubId: { type: Schema.Types.ObjectId, ref: 'Hub', required: true },
  destinationCity: { type: String, required: true, trim: true },
  weightKg: { type: Number, required: true, min: 0.1, max: 30 },
  serviceType: { type: String, enum: services, default: 'standard' },
  charge: { type: Number, required: true, min: 0 },
  status: { type: String, enum: [...progress, 'cancelled'], default: 'booked' },
}, { timestamps: true, collection: 'Parcel' });
parcelSchema.index({ customerId: 1, createdAt: -1 });
export const Parcel = model('Parcel', parcelSchema);
