import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/generate
 * 
 * Generates a 3D food model using 3DAI Studio API.
 * 
 * Flow:
 * 1. Convert image to Base64.
 * 2. Submit task to 3DAI Studio.
 * 3. Poll for status until FINISHED.
 * 4. Download GLB and upload to Supabase.
 */

export const maxDuration = 300; // 5 min max for generation

const API_KEY = process.env.THREE_DAI_STUDIO_API_KEY;
const BASE_URL = "https://api.3daistudio.com";

async function pollTaskStatus(taskId: string): Promise<string | null> {
  const maxRetries = 60; // 5 minutes (5s interval)
  let retries = 0;

  while (retries < maxRetries) {
    try {
      const res = await fetch(`${BASE_URL}/v1/generation-request/${taskId}/status/`, {
        headers: {
          "Authorization": `Bearer ${API_KEY}`,
        },
        // We can't easily set a signal timeout here without more boilerplate,
        // but catching the error is the main goal.
      });

      if (!res.ok) {
        if (res.status === 429) {
          console.warn("[generate] Rate limited by 3DAI Studio. Waiting 10s...");
          await new Promise((resolve) => setTimeout(resolve, 10000));
          continue;
        }
        throw new Error(`API Error: ${res.status} ${res.statusText}`);
      }

      const data = await res.json();
      console.log(`[generate] Task ${taskId}: ${data.status}`);

      if (data.status === "FINISHED") {
        const modelResult = data.results?.find((r: any) => r.type === "model");
        return modelResult?.url || null;
      }

      if (data.status === "FAILED") {
        throw new Error(`3DAI Studio reported task failure.`);
      }

    } catch (err: any) {
      console.error(`[generate] Polling error (Attempt ${retries}):`, err.message);
      // If it's a real failure (not just a timeout), we might want to stop, 
      // but usually retrying is safer for "Connect Timeout".
    }

    // Wait 5 seconds before polling again
    await new Promise((resolve) => setTimeout(resolve, 5000));
    retries++;
  }

  throw new Error("Generation timed out after 5 minutes.");
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    if (!API_KEY) {
      return NextResponse.json({ error: "3DAI Studio API Key is missing" }, { status: 500 });
    }

    console.log("[generate] Starting generation with 3DAI Studio...");

    // Convert image to Base64
    const bufferImage = Buffer.from(await file.arrayBuffer());
    const base64Image = `data:${file.type};base64,${bufferImage.toString("base64")}`;

    // 1. Submit Generation Task with Retry
    let task_id = "";
    let submitSuccess = false;
    let submitAttempts = 0;

    while (submitAttempts < 3 && !submitSuccess) {
      try {
        const submitRes = await fetch(`${BASE_URL}/v1/3d-models/tripo/image-to-3d/`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image: base64Image,
            texture: true,
            pbr: true,
          }),
        });

        if (!submitRes.ok) {
          const errBody = await submitRes.text();
          if (submitRes.status === 402) {
            throw new Error("Insufficient 3DAI Studio credits. This model requires 60 credits, but you have 20.");
          }
          throw new Error(`HTTP ${submitRes.status}: ${errBody}`);
        }

        const data = await submitRes.json();
        task_id = data.task_id;
        submitSuccess = true;
      } catch (err: any) {
        submitAttempts++;
        console.error(`[generate] Submission error (Attempt ${submitAttempts}):`, err.message);
        if (submitAttempts < 3) await new Promise(r => setTimeout(r, 2000));
      }
    }

    if (!submitSuccess || !task_id) {
      throw new Error("Failed to submit generation task to 3DAI Studio after 3 attempts.");
    }

    console.log(`[generate] Task created: ${task_id}`);

    // 2. Poll for Status
    const modelUrlFromApi = await pollTaskStatus(task_id);

    if (!modelUrlFromApi) {
      throw new Error("No model URL returned from API.");
    }

    // 3. Download the GLB
    const modelRes = await fetch(modelUrlFromApi);
    const glbBuffer = await modelRes.arrayBuffer();

    // 4. Supabase Integration
    let supabaseModelUrl = "";
    let supabaseImageUrl = "";

    try {
      if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        const { supabase } = await import("@/lib/supabase");
        
        // Upload image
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
        
        console.log("[generate] Successfully saved to Supabase!", { supabaseImageUrl, supabaseModelUrl });
      }
    } catch (uploadErr) {
      console.error("[generate] Supabase upload failed:", uploadErr);
    }

    return new NextResponse(glbBuffer, {
      status: 200,
      headers: {
        "Content-Type": "model/gltf-binary",
        "Content-Disposition": `attachment; filename="food_model.glb"`,
        "X-Source": "3daistudio",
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
