import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;

const connectDB = async () => {
  let uri = process.env.MONGO_URI;

  if (uri && uri !== 'undefined' && uri !== '') {
    try {
      await mongoose.connect(uri);
      console.log(`MongoDB Connected: ${mongoose.connection.host}`);
      return;
    } catch (err) {
      console.log(`MongoDB Atlas connection failed: ${err.message}`);
      console.log('Falling back to in-memory MongoDB...');
    }
  } else {
    console.log('No MONGO_URI provided, starting in-memory MongoDB...');
  }

  memoryServer = await MongoMemoryServer.create();
  uri = memoryServer.getUri();
  await mongoose.connect(uri);
  console.log(`In-memory MongoDB started`);
};

const getMemoryServer = () => memoryServer;

export default connectDB;
export { getMemoryServer };
