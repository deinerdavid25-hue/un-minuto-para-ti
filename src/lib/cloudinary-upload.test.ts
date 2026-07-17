import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { uploadToCloudinary } from "@/lib/cloudinary-upload"

const ORIGINAL_ENV = { ...process.env }

function makeFile() {
  return new File(["data"], "photo.png", { type: "image/png" })
}

describe("uploadToCloudinary", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = "demo-cloud"
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET = "demo-preset"
  })

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV }
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it("throws when the cloud name is missing", async () => {
    delete process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
    await expect(uploadToCloudinary(makeFile(), "folder")).rejects.toThrow(
      "Cloudinary environment variables are not set.",
    )
  })

  it("throws when the upload preset is missing", async () => {
    delete process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
    await expect(uploadToCloudinary(makeFile(), "folder")).rejects.toThrow(
      "Cloudinary environment variables are not set.",
    )
  })

  it("posts the file to the correct endpoint and maps the response", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        secure_url: "https://cdn/img.png",
        public_id: "folder/img",
        duration: 12.5,
      }),
    })
    vi.stubGlobal("fetch", fetchMock)

    const result = await uploadToCloudinary(makeFile(), "memories")

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe(
      "https://api.cloudinary.com/v1_1/demo-cloud/auto/upload",
    )
    expect(init.method).toBe("POST")
    expect(init.body).toBeInstanceOf(FormData)
    const body = init.body as FormData
    expect(body.get("upload_preset")).toBe("demo-preset")
    expect(body.get("folder")).toBe("memories")
    expect(body.get("file")).toBeInstanceOf(File)

    expect(result).toEqual({
      url: "https://cdn/img.png",
      publicId: "folder/img",
      duration: 12.5,
    })
  })

  it("throws with the API error message when the response is not ok", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ error: { message: "File too large" } }),
      }),
    )

    await expect(uploadToCloudinary(makeFile(), "folder")).rejects.toThrow(
      "File too large",
    )
  })

  it("falls back to a generic message when the error has no message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({}),
      }),
    )

    await expect(uploadToCloudinary(makeFile(), "folder")).rejects.toThrow(
      "Upload failed",
    )
  })
})
