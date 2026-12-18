import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { refreshAll } from './newsService.js';

await connectDB(process.env.MONGODB_URI);
console.table(await refreshAll());
await mongoose.disconnect();
