import mongoose from 'mongoose';
import { services } from '../models/index.js';

export default function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body ?? {};
  if (typeof destinationCity !== 'string' || !destinationCity.trim()
      || !Number.isFinite(weightKg) || weightKg < 0.1 || weightKg > 30
      || !services.includes(serviceType) || !mongoose.isObjectIdOrHexString(originHubId)) {
    return res.status(400).json({ success: false, message: 'Provide a destination city, a weight from 0.1 to 30 kg, a service and a valid origin hub.' });
  }
  next();
}
