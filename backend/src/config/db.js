import mongoose from 'mongoose';

let memoryServer = null;

const connectWithUri = async (uri) => {
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
};

export const connectDB = async () => {
  const useMemory = process.env.USE_MEMORY_DB === 'true';
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ai-support-ops';

  if (useMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    await connectWithUri(memoryServer.getUri());
    console.log('Using in-memory MongoDB (USE_MEMORY_DB=true)');
    return;
  }

  try {
    await connectWithUri(uri);
  } catch (err) {
    if (process.env.NODE_ENV === 'production') throw err;

    console.warn(`Local MongoDB unavailable (${err.message}). Starting in-memory database for development...`);
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    await connectWithUri(memoryServer.getUri());
    console.log('In-memory MongoDB ready — data resets when the server stops.');
  }
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};
