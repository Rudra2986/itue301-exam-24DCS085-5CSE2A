import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import './listeners/notificationListener.js';

const { MONGO_URI, JWT_SECRET, PORT = 4000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env.');
await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`SwiftParcel API listening on port ${PORT}`));
