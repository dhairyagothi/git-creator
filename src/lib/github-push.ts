/**
 * github-push.ts
 * Pushes a README.md to the user's GitHub profile repo (username/username)
 * using the GitHub Contents API with a Personal Access Token.
 */

export interface PushResult {
  success: boolean;
  url?: string;
  error?: string;
}

/**
 * Pushes (creates or updates) README.md in the user's profile repo.
 * The profile repo is always `{username}/{username}`.
 *
 * @param username  GitHub username
 * @param token     Personal Access Token with `repo` or `public_repo` scope
 * @param content   Markdown content to write
 */
export async function pushReadmeToGitHub(
  username: string,
  token: string,
  content: string
): Promise<PushResult> {
  const repo = username; // profile repo = username/username
  const path = "README.md";
  const apiBase = `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repo)}/contents/${path}`;

  const headers: HeadersInit = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };

  // 1️⃣  Check if README already exists (to get its SHA for updates)
  let sha: string | undefined;
  try {
    const existing = await fetch(apiBase, { headers });
    if (existing.ok) {
      const data = await existing.json();
      sha = data.sha as string;
    } else if (existing.status === 404) {
      // File doesn't exist yet — that's fine, we'll create it
      sha = undefined;
    } else if (existing.status === 401) {
      return { success: false, error: "Invalid token. Make sure it has repo access." };
    } else {
      return { success: false, error: `GitHub API error: ${existing.status}` };
    }
  } catch {
    return { success: false, error: "Network error while checking existing README." };
  }

  // 2️⃣  Base64-encode the markdown content
  const encoded = btoa(unescape(encodeURIComponent(content)));

  // 3️⃣  PUT the file
  const body = JSON.stringify({
    message: sha ? "Update README via git-creator" : "Add README via git-creator",
    content: encoded,
    ...(sha ? { sha } : {}),
  });

  try {
    const putRes = await fetch(apiBase, { method: "PUT", headers, body });

    if (putRes.ok) {
      const data = await putRes.json();
      const url: string =
        data?.content?.html_url ??
        `https://github.com/${username}/${repo}/blob/main/README.md`;
      return { success: true, url };
    }

    const errBody = await putRes.json().catch(() => ({}));
    const message =
      (errBody as { message?: string }).message ?? `HTTP ${putRes.status}`;

    if (putRes.status === 401)
      return { success: false, error: "Invalid or expired token." };
    if (putRes.status === 403)
      return { success: false, error: "Token lacks write permissions on this repo." };
    if (putRes.status === 404)
      return {
        success: false,
        error: `Profile repo "${username}/${repo}" not found. Create it on GitHub first.`,
      };

    return { success: false, error: message };
  } catch {
    return { success: false, error: "Network error while pushing README." };
  }
}
