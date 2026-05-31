import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const MODELS_DIR = 'C:/Users/USMAN/Desktop/foodm1/foodm';

async function uploadModels() {
  console.log('🚀 Starting GLB model upload...');

  const files = fs.readdirSync(MODELS_DIR).filter(f => f.endsWith('.glb'));
  
  for (const file of files) {
    const dishName = file.replace('.glb', '');
    const filePath = path.join(MODELS_DIR, file);
    const fileBuffer = fs.readFileSync(filePath);

    console.log(`📦 Uploading ${file}...`);

    // 1. Upload to Storage
    const storagePath = `manual/${file}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('food-models')
      .upload(storagePath, fileBuffer, {
        contentType: 'model/gltf-binary',
        upsert: true
      });

    if (uploadError) {
      console.error(`❌ Failed to upload ${file}:`, uploadError.message);
      continue;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('food-models')
      .getPublicUrl(storagePath);

    console.log(`✅ Uploaded to ${publicUrl}`);

    // 2. Update Database
    const { data: updateData, error: updateError } = await supabase
      .from('dishes')
      .update({ model_url: publicUrl })
      .ilike('name', `%${dishName}%`);

    if (updateError) {
      console.error(`❌ Failed to update database for ${dishName}:`, updateError.message);
    } else {
      console.log(`✨ Database updated for ${dishName}`);
    }
  }

  console.log('🏁 All models processed!');
}

uploadModels();
