export async function uploadToCloudinary(
  file: File,
  folder: string
): Promise<{ url: string; publicId: string; duration?: number }> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary environment variables are not set.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", folder);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
    { method: "POST", body: formData }
  );

  if (!res.ok) {
    const err = await res.json() as { error?: { message?: string } };
    throw new Error(err.error?.message ?? "Upload failed");
  }

  const data = await res.json() as {
    secure_url: string;
    public_id: string;
    duration?: number;
  };

  return {
    url: data.secure_url,
    publicId: data.public_id,
    duration: data.duration,
  };
}
