import * as mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { resolve } from 'path';

// Load environment variables from .env file
dotenv.config({ path: resolve(__dirname, '../../.env') });

async function ensureIndexes() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('❌ MONGO_URI is not defined in .env');
    process.exit(1);
  }

  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB');

    const collection = mongoose.connection.collection('users');

    const desiredIndexes = [
      {
        key: { emailLower: 1 },
        options: { unique: true, name: 'emailLower_unique' },
      },
      {
        key: { name: 'text', email: 'text' },
        options: { 
          weights: { name: 3, email: 1 },
          name: 'name_email_text' 
        },
      },
      {
        key: { age: 1, createdAt: -1 },
        options: { name: 'age_1_createdAt_-1' },
      },
    ];

    console.log('\n🔍 Verifying indexes for "users" collection...');

    // Get existing indexes
    const existingIndexes = await collection.indexes();
    const existingNames = existingIndexes.map((idx) => idx.name);

    for (const index of desiredIndexes) {
      if (existingNames.includes(index.options.name)) {
        console.log(`ℹ️  Index "${index.options.name}" already exists.`);
      } else {
        console.log(`➕ Creating index "${index.options.name}"...`);
        await collection.createIndex(index.key as any, index.options);
        console.log(`✅ Index "${index.options.name}" created successfully.`);
      }
    }

    // List all current indexes
    console.log('\n📊 Current Indexes in "users":');
    const finalIndexes = await collection.indexes();
    finalIndexes.forEach((idx) => {
      console.log(` - ${idx.name}: ${JSON.stringify(idx.key)}`);
    });

    console.log('\n✨ All indexes are synchronized!');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error ensuring indexes:', error);
    process.exit(1);
  }
}

ensureIndexes();
