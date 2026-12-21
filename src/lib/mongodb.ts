import { connectDB } from './mongoose';

export const emailCollation = { locale: 'en', strength: 2 };

export async function accounts() {
  const { connection } = await connectDB();
  if (!connection.db) throw new Error('Database unavailable');
  return connection.db.collection('users');
}

export async function getUserByEmail(email: string) {
  const users = await accounts();
  return users.findOne(
    { email: email.trim().toLowerCase() },
    { collation: emailCollation, projection: { email: 1, password: 1, name: 1, image: 1 } },
  );
}

export async function createAccount(name: string, email: string, passwordHash: string) {
  const users = await accounts();
  // Enforce uniqueness at write time, even if two registration forms submit together.
  await users.createIndex({ email: 1 }, {
    name: 'account_email_unique',
    unique: true,
    collation: emailCollation,
    partialFilterExpression: { email: { $type: 'string' } },
  });
  const now = new Date();
  return users.insertOne({
    name, email: email.trim().toLowerCase(), password: passwordHash,
    emailVerified: null, createdAt: now, updatedAt: now,
  });
}
