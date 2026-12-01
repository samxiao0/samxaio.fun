const ALLOWED_EMAIL = "syedsame2244@gmail.com";

interface VercelRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: {
    fileName?: string;
    folder?: string;
    contentBase64?: string;
  };
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (payload: unknown) => void;
}

async function verifyFirebaseOwnerToken(idToken: string, webApiKey: string): Promise<string> {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(webApiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    },
  );

  if (!res.ok) {
    throw new Error("Invalid or expired Firebase authentication token.");
  }

  const data = (await res.json()) as {
    users?: Array<{ email?: string; emailVerified?: boolean }>;
  };

  const user = data.users?.[0];
  if (!user?.email || !user.emailVerified) {
    throw new Error("Verified email required.");
  }

  if (user.email.toLowerCase() !== ALLOWED_EMAIL) {
    throw new Error("Forbidden: unauthorized Google account.");
  }

  return user.email;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const authHeader = req.headers.authorization;
    const token =
      typeof authHeader === "string" && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : "";

    if (!token) {
      res.status(401).json({ error: "Missing authorization token." });
      return;
    }

    const webApiKey = process.env.FIREBASE_WEB_API_KEY || process.env.VITE_FIREBASE_API_KEY;
    const githubToken = process.env.GITHUB_TOKEN;
    const githubRepo = process.env.GITHUB_STORAGE_REPO || "samxiao0/samxaio.fun";
    const githubBranch = process.env.GITHUB_STORAGE_BRANCH || "main";

    if (!webApiKey) {
      res.status(500).json({ error: "Server missing FIREBASE_WEB_API_KEY." });
      return;
    }
    if (!githubToken) {
      res.status(500).json({ error: "Server missing GITHUB_TOKEN." });
      return;
    }

    await verifyFirebaseOwnerToken(token, webApiKey);

    const { fileName, folder = "images", contentBase64 } = req.body || {};
    if (!fileName || !contentBase64) {
      res.status(400).json({ error: "fileName and contentBase64 are required." });
      return;
    }

    const safeFolder = folder === "documents" ? "documents" : "images";
    const cleanName = fileName
      .replace(/[^a-zA-Z0-9._-]/g, "-")
      .replace(/-+/g, "-")
      .toLowerCase();
    const targetPath = `public/uploads/${safeFolder}/${Date.now()}-${cleanName}`;

    const apiUrl = `https://api.github.com/repos/${githubRepo}/contents/${targetPath}`;
    const ghHeaders = {
      Authorization: `Bearer ${githubToken}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "samxiao-portfolio-cms",
    };

    const uploadRes = await fetch(apiUrl, {
      method: "PUT",
      headers: ghHeaders,
      body: JSON.stringify({
        message: `chore(cms): upload ${cleanName}`,
        content: contentBase64,
        branch: githubBranch,
      }),
    });

    const uploadBody = (await uploadRes.json()) as {
      message?: string;
      content?: { download_url?: string; path?: string };
    };

    if (!uploadRes.ok) {
      res.status(uploadRes.status).json({
        error: uploadBody?.message || "GitHub upload failed.",
      });
      return;
    }

    const savedPath = uploadBody.content?.path || targetPath;
    const rawUrl =
      uploadBody.content?.download_url ||
      `https://raw.githubusercontent.com/${githubRepo}/${githubBranch}/${savedPath}`;
    const cdnUrl = `https://cdn.jsdelivr.net/gh/${githubRepo}@${githubBranch}/${savedPath}`;

    res.status(200).json({
      rawUrl,
      cdnUrl,
      path: savedPath,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Upload error";
    const statusCode = message.includes("Forbidden")
      ? 403
      : message.includes("Invalid") || message.includes("Verified")
        ? 401
        : 500;
    res.status(statusCode).json({ error: message });
  }
}
