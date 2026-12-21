import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';

const localUri = 'mongodb://127.0.0.1:27017/moneymatrix';

// Only manage the project's default, unauthenticated loopback database.
export function usesLocalDatabase(uri: string | undefined) {
  return /^mongodb:\/\/(?:localhost|127\.0\.0\.1)(?::27017)?\/moneymatrix$/.test(uri ?? '');
}

export async function startLocalDatabase() {
  const client = new MongoClient(localUri, { serverSelectionTimeoutMS: 1000 });
  try {
    await client.db().command({ ping: 1 });
    console.log('Using MongoDB already running on port 27017.');
    return;
  } catch (error) {
    if (!(error instanceof Error && error.message.includes('ECONNREFUSED'))) {
      throw new Error('Cannot reach MongoDB. Check the service on port 27017.', { cause: error });
    }
  } finally {
    await client.close();
  }

  const dbPath = path.resolve('.mongodb_data');
  await mkdir(dbPath, { recursive: true });
  console.log('Starting persistent MongoDB on 127.0.0.1:27017...');
  const server = await MongoMemoryServer.create({
    instance: {
      ip: '127.0.0.1', port: 27017, portGeneration: false,
      dbName: 'moneymatrix', dbPath, storageEngine: 'wiredTiger',
    },
  });
  console.log('MongoDB ready at ' + localUri);
  return server;
}
