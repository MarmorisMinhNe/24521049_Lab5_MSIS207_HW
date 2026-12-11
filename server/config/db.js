import mongoose from 'mongoose';

// Mongoose 8: promise-based connect, no callbacks,
// no useNewUrlParser / useUnifiedTopology flags (they were removed).
export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is missing. Copy server/.env.example to server/.env and fill it in.');
  }
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}
