import mongoose from 'mongoose';
import { seedCatalogAndInventory } from './seeder';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Ensure the mongoose cache is preserved across hot reloads in development
declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache | undefined;
  // eslint-disable-next-line no-var
  var seeded: boolean | undefined;
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (!global.mongoose) {
    global.mongoose = { conn: null, promise: null };
  }
  const cached = global.mongoose;

  if (cached.conn) {
    // If connection exists but seeder didn't run, check flag
    if (!global.seeded) {
      global.seeded = true;
      await seedCatalogAndInventory();
    }
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 20, // Enterprise connection pooling
      autoIndex: true, // Enable automatic index builds
    };

    cached.promise = mongoose.connect(MONGODB_URI!, opts).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
    // Trigger seeder only once per process lifecycle
    if (!global.seeded) {
      global.seeded = true;
      await seedCatalogAndInventory();
    }
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn!;
}
