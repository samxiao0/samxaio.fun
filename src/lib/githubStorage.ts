import { auth } from "@/lib/firebase";

export interface GitHubUploadResult {
  rawUrl: string;
  cdnUrl: string;
  path: string;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

export async function uploadAssetToGitHub(
  file: File,
  folder: "images" | "documents" = "images",
): Promise<GitHubUploadResult> {
  const currentUser = auth?.currentUser;
  if (!currentUser) {
    throw new Error("Sign in with Google first to upload assets.");
  }

  const idToken = await currentUser.getIdToken();
  const contentBase64 = await fileToBase64(file);

  const res = await fetch("/api/github-upload", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      fileName: file.name,
      folder,
      contentBase64,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || `Upload failed (${res.status})`);
  }

  return data as GitHubUploadResult;
}
