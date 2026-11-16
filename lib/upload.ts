/**
 * Browser-direct file uploads to Cloudinary, signed by grow-be.
 *
 *   const { url } = await uploadFile(file, {
 *     visibility: "protected", // or "public"
 *     resourceType: "video",   // "image" | "video" | "raw" (documents)
 *   });
 *   // save `url` as the course/lesson content's mediaUrl
 *
 * - The backend signs the folder, visibility and allowed formats, so they
 *   cannot be changed here; the file goes straight to Cloudinary and never
 *   passes through our servers.
 * - "public" files can be viewed by anyone with the URL (thumbnails, previews).
 * - "protected" files only open through a signed URL, which the API includes in
 *   course responses for enrolled students and removes for everyone else.
 *   Store the returned URL as-is; never show it to users directly.
 * - Only admins and tutors can get an upload signature.
 */

export type UploadVisibility = "public" | "protected";
export type UploadResourceType = "image" | "video" | "raw";

type SignedUploadParams = {
  api_key: string;
  timestamp: number;
  signature: string;
  folder: string;
  type: string;
  allowed_formats: string;
  upload_url: string;
};

export type UploadedFile = {
  url: string;
  publicId: string;
  resourceType: string;
  format?: string;
  bytes?: number;
  duration?: number;
};

export async function uploadFile(
  file: File,
  opts: {
    visibility: UploadVisibility;
    resourceType: UploadResourceType;
    onProgress?: (percent: number) => void;
  },
): Promise<UploadedFile> {
  const sigRes = await fetch("/api/uploads/signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      visibility: opts.visibility,
      resourceType: opts.resourceType,
    }),
  });
  if (!sigRes.ok) {
    const err = await sigRes.json().catch(() => ({}));
    throw new Error(err?.message || err?.error || "Could not start upload");
  }
  const params: SignedUploadParams = await sigRes.json();

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", params.api_key);
  form.append("timestamp", String(params.timestamp));
  form.append("signature", params.signature);
  form.append("folder", params.folder);
  form.append("type", params.type);
  form.append("allowed_formats", params.allowed_formats);

  // XMLHttpRequest (not fetch) so large videos can report upload progress.
  const result = await new Promise<any>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", params.upload_url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && opts.onProgress) {
        opts.onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () => {
      let body: any = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        // fall through to the status check
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(body);
      else reject(new Error(body?.error?.message || "Upload failed"));
    };
    xhr.onerror = () => reject(new Error("Upload failed: network error"));
    xhr.send(form);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type,
    format: result.format,
    bytes: result.bytes,
    duration: result.duration,
  };
}
