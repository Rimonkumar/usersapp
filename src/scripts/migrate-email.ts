import * as mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { resolve } from 'path';

// Load .env from project root
dotenv.config({ path: resolve(__dirname, '../../.env') });

async function runMigration() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('❌ MONGO_URI is not defined in .env');
    process.exit(1);
  }

  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB');

    // Access collection directly to avoid schema strictness issues during migration
    const collection = mongoose.connection.collection('users');

    const cursor = collection.find({ emailLower: { $exists: false } });
    const count = await cursor.count();

    console.log(`🔍 Found ${count} users needing migration`);

    let updatedCount = 0;
    while (await cursor.hasNext()) {
      const doc = await cursor.next();
      if (doc && doc.email) {
        await collection.updateOne(
          { _id: doc._id },
          { $set: { emailLower: doc.email.toLowerCase() } }
        );
        updatedCount++;
        if (updatedCount % 100 === 0) console.log(`  - Updated ${updatedCount} users...`);
      }
    }

    console.log(`\n✨ Migration completed!`);
    console.log(`📊 Total updated: ${updatedCount}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
