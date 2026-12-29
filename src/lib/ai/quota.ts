import { ObjectId } from 'mongodb';
import { accounts } from '../mongodb';

// Atomic, account-scoped counters shared by all server instances. No chat text is stored.
export async function reserveQuestion(userId: string, now = Date.now()) {
  const users = await accounts();
  const minute = Math.floor(now / 60000);
  const day = Math.floor(now / 86400000);
  const count = (field: string, interval: number) => ({
    $cond: [{ $eq: ['$advisor.' + field, interval] }, { $ifNull: ['$advisor.' + field + 'Count', 0] }, 0],
  });
  const byMinute = count('minute', minute);
  const byDay = count('day', day);
  const result = await users.updateOne({
    _id: new ObjectId(userId),
    $expr: { $and: [{ $lt: [byMinute, 5] }, { $lt: [byDay, 50] }] },
  }, [{ $set: { advisor: {
    day, minute, dayCount: { $add: [byDay, 1] }, minuteCount: { $add: [byMinute, 1] },
  } } }]);
  return result.matchedCount === 1;
}
