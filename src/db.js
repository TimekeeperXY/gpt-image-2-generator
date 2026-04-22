import Dexie from 'dexie';

export const db = new Dexie('ImageGeneratorDB');

db.version(1).stores({
  generations: '++id, prompt, imageUrl, timestamp, aspectRatio, model'
});

export const saveGeneration = async (data) => {
  return await db.generations.add({
    ...data,
    timestamp: Date.now()
  });
};

export const getHistory = async () => {
  return await db.generations.orderBy('timestamp').reverse().toArray();
};
