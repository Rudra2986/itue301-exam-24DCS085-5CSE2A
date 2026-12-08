import 'dotenv/config';
import mongoose from 'mongoose';
import { Hub } from './models/index.js';

await mongoose.connect(process.env.MONGO_URI);
try {
  const hubs = [
    { name: 'Anand Central', city: 'Anand', pincode: '388001', isOperational: true },
    { name: 'Ahmedabad West', city: 'Ahmedabad', pincode: '380015', isOperational: true },
    { name: 'Vadodara East', city: 'Vadodara', pincode: '390019', isOperational: false },
  ];
  for (const hub of hubs) {
    await Hub.updateOne({ name: hub.name }, { $setOnInsert: hub }, { upsert: true, runValidators: true });
  }
  console.log('Seed hubs are available.');
} finally {
  await mongoose.disconnect();
}
