import mongoose from 'mongoose';

let connection;

export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not set');
  }

  mongoose.set('strictQuery', true);

  if (!connection) {
    connection = mongoose.connect(uri).catch(err => {
      connection = undefined;
      throw err;
    });
  }

  return connection;
}