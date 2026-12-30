// Small ordered batches overlap independent native decrypt operations. Raw
// records and decrypted results remain confined to the current request.
export async function* decryptedCursor(cursor, codec, { batchSize = 8, inspect } = {}) {
  let batch = [];
  async function decode(items) {
    return Promise.all(items.map(document => codec.decryptForApplication(document)));
  }
  try {
    for await (const document of cursor) {
      inspect?.(document);
      batch.push(document);
      if (batch.length >= batchSize) {
        const decoded = await decode(batch);
        batch = [];
        for (const row of decoded) yield row;
      }
    }
    if (batch.length) for (const row of await decode(batch)) yield row;
  } finally { await cursor.close(); }
}
