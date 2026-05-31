import { NextRequest, NextResponse } from "next/server";
import { Client, handle_file } from "@gradio/client";

/**
 * POST /api/generate
 * 
 * Generates a 3D food model using Stability AI's Stable Fast 3D (SF3D).
 */

export const maxDuration = 300; // 5 min max for generation

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    console.log("[generate] Starting generation with Stable Fast 3D...");

    // 1. Connect to Gradio Space
    const hfToken = process.env.HF_TOKEN;
    if (hfToken) console.log("[generate] Using Hugging Face Token for authentication.");

    // Using direct URL for better stability
    const client = await Client.connect("https://stabilityai-stable-fast-3d.hf.space", {
      token: hfToken as any
    });

    // Convert File to Blob for better compatibility with Gradio handle_file
    const blob = new Blob([await file.arrayBuffer()], { type: file.type });
    console.log(`[generate] Sending file: ${file.name} (${file.size} bytes, type: ${file.type})`);

    // 2. Run Prediction
    // Using the official object-based format as verified from the Gradio API docs
    const result = await client.predict("/run_button", {
      input_image: handle_file(blob), // correctly wrapped Blob
      foreground_ratio: 0.5,
      remesh_option: "None",
      vertex_count: -1,
      texture_size: 512,
    }) as any;

    console.log("[generate] Prediction successful! Result keys:", Object.keys(result));

    // result.data is an array [bg_removed_image_path, model_glb_path]
    if (!result.data || !result.data[1]) {
      throw new Error("Failed to generate model: No output data returned from SF3D.");
    }

    const modelObj = result.data[1];
    const modelUrl = typeof modelObj === 'string' ? modelObj : modelObj.url;

    if (!modelUrl) {
      throw new Error("Model URL not found in API response.");
    }

    // 3. Download the GLB from Gradio's temporary storage
    const modelRes = await fetch(modelUrl);
    if (!modelRes.ok) throw new Error("Failed to download generated GLB.");
    const glbBuffer = await modelRes.arrayBuffer();

    // 4. Supabase Integration
    let supabaseModelUrl = "";
    let supabaseImageUrl = "";

    try {
      if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        const { supabase } = await import("@/lib/supabase");
        
        // Upload original image
        const imageExt = file.name.split('.').pop() || 'png';
        const imageFileName = `food_${Date.now()}.${imageExt}`;
        const { data: imgData, error: imgError } = await supabase.storage
          .from('food-images')
          .upload(imageFileName, file, { contentType: file.type });
          
        if (!imgError && imgData) {
          supabaseImageUrl = supabase.storage.from('food-images').getPublicUrl(imgData.path).data.publicUrl;
        }

        // Upload GLB
        const modelFileName = `model_${Date.now()}.glb`;
        const { data: modelData, error: modelError } = await supabase.storage
          .from('food-models')
          .upload(modelFileName, glbBuffer, { contentType: "model/gltf-binary" });

        if (!modelError && modelData) {
          supabaseModelUrl = supabase.storage.from('food-models').getPublicUrl(modelData.path).data.publicUrl;
        }
        
        // 5. Save to Database
        if (supabaseModelUrl) {
          const { error: dbError } = await supabase
            .from('dishes')
            .insert({
              name: `AI Generation ${new Date().toLocaleDateString()}`,
              price: 15.00,
              restaurant: "AI Studio",
              category: "fastfood", // default
              emoji: "🤖",
              description: "High-quality 3D food model generated via Stability AI SF3D Cloud.",
              image_url: supabaseImageUrl,
              model_url: supabaseModelUrl,
              rating: 5.0,
              tags: ["ai-generated", "3d-model"]
            });
            
          if (dbError) console.error("[generate] Database save failed:", dbError.message);
          else console.log("[generate] Successfully saved to Database!");
        }

        console.log("[generate] Successfully saved to Supabase Storage!", { supabaseImageUrl, supabaseModelUrl });
      }
    } catch (uploadErr) {
      console.error("[generate] Supabase operation failed:", uploadErr);
    }

    return new NextResponse(glbBuffer, {
      status: 200,
      headers: {
        "Content-Type": "model/gltf-binary",
        "Content-Disposition": `attachment; filename="food_model.glb"`,
        "X-Source": "stable-fast-3d",
        "X-Supabase-Model-Url": supabaseModelUrl,
        "X-Supabase-Image-Url": supabaseImageUrl,
      },
    });

  } catch (error: any) {
    console.error("[generate] Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate 3D model" },
      { status: 500 }
    );
  }
}

