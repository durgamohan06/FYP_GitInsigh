import { getCookieValue } from "../services/github-oauth.js";
import type { Request, Response } from "express";

async function githubWrite(req: Request, res: Response, path: string, method: string, body: object) {
  if (!req.is("application/json")) return res.sendStatus(415);
  const token = req.get("authorization")?.match(/^Bearer (.+)$/i)?.[1]
    || getCookieValue(req.get("cookie") || null, "github_token");
  if (!token) return res.status(401).json({ message: "Sign in to GitHub or set your personal token first." });
  try {
    const result = await fetch("https://api.github.com" + path, {
      method, headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = result.status === 204 ? {} : await result.json();
    if (!result.ok) return res.status(result.status).json({ message: data.errors?.[0]?.message || data.message || "GitHub declined this request." });
    return res.status(200).json({ repository: data.full_name, alreadyCollaborating: result.status === 204 });
  } catch {
    return res.status(502).json({ message: "GitHub could not confirm the result. Check the repository on GitHub before retrying." });
  }
}

export function createRepository(req: Request, res: Response) {
  const { name, private: privateRepo } = req.body ?? {};
  if (typeof name !== "string" || !/^[\w.-]{1,100}$/.test(name) || typeof privateRepo !== "boolean")
    return res.status(400).json({ message: "Enter a valid repository name and visibility." });
  return githubWrite(req, res, "/user/repos", "POST", { name, private: privateRepo });
}

export function inviteCollaborator(req: Request, res: Response) {
  const { owner, repo } = req.params;
  const username = req.body?.username;
  if (![owner, repo, username].every(v => typeof v === "string" && /^[\w.-]+$/.test(v) && v !== "." && v !== ".."))
    return res.status(400).json({ message: "Enter a GitHub username." });
  return githubWrite(req, res, `/repos/${owner}/${repo}/collaborators/${username}`, "PUT", { permission: "push" });
}
