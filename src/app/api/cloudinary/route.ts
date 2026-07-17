import { NextResponse } from "next/server"

type CloudinaryResource = {
  public_id: string
  secure_url: string
  created_at: string
}

type CloudinaryResponse = {
  resources: CloudinaryResource[]
  next_cursor?: string
  error?: { message: string }
}

async function fetchAllResources(
  cloudName: string,
  credentials: string,
  resourceType: "image" | "video"
): Promise<CloudinaryResource[]> {
  const all: CloudinaryResource[] = []
  let nextCursor: string | undefined = undefined

  do {
    const cursorParam = nextCursor ? `&next_cursor=${encodeURIComponent(nextCursor)}` : ""
    const url = `https://api.cloudinary.com/v1_1/${cloudName}/resources/${resourceType}?type=upload&max_results=500${cursorParam}`

    const res = await fetch(url, {
      headers: { Authorization: `Basic ${credentials}` },
      next: { revalidate: 0 },
    })

    if (!res.ok) {
      throw new Error(
        `Cloudinary request failed (${resourceType}): ${res.status} ${res.statusText}`
      )
    }

    const data: CloudinaryResponse = await res.json()

    if (data.error) {
      throw new Error(`Cloudinary error (${resourceType}): ${data.error.message}`)
    }

    all.push(...(data.resources ?? []))
    nextCursor = data.next_cursor
  } while (nextCursor)

  return all
}

export async function GET() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!
  const apiKey = "562766866781285"
  const apiSecret = process.env.CLOUDINARY_API_SECRET!

  if (!apiSecret) {
    return NextResponse.json(
      { photos: [], videos: [], error: "Missing CLOUDINARY_API_SECRET" },
      { status: 500 }
    )
  }

  const credentials = btoa(`${apiKey}:${apiSecret}`)

  try {
    const [rawPhotos, rawVideos] = await Promise.all([
      fetchAllResources(cloudName, credentials, "image"),
      fetchAllResources(cloudName, credentials, "video"),
    ])

    console.log("=== TODOS LOS PUBLIC_IDS DE FOTOS ===");
    rawPhotos.forEach(r => console.log(r.public_id));
    console.log("=== TODOS LOS PUBLIC_IDS DE VIDEOS ===");
    rawVideos.forEach(r => console.log(r.public_id));

    const isRealMemory = (r: CloudinaryResource) => {
      const id = r.public_id;
      // Los public_ids reales son hashes: solo letras minúsculas y dígitos, sin separadores
      return /^[a-z0-9]{10,}$/.test(id);
    }

    const photos = rawPhotos.filter(isRealMemory).map((r) => ({
      id: r.public_id,
      url: r.secure_url,
      caption: r.public_id.split("/").pop()?.replace(/_/g, " ") || "Recuerdo",
      uploadedAt: new Date(r.created_at).getTime(),
    }))

    const videos = rawVideos.filter(isRealMemory).map((r) => ({
      id: r.public_id,
      url: r.secure_url,
      uploadedAt: new Date(r.created_at).getTime(),
    }))

    return NextResponse.json({ photos, videos })
  } catch (error) {
    console.error("Cloudinary API error:", error)
    return NextResponse.json(
      { photos: [], videos: [], error: "Failed to fetch from Cloudinary" },
      { status: 500 }
    )
  }
}
