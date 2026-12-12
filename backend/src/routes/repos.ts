/**
 * Repos Routes — /api/repos
 *
 *   GET /api/repos          → List all repositories for authenticated user
 *   GET /api/repos/insights → Repository insights (owned, collaborated, contributed)
 *   GET /api/repos/detail   → Detailed repository analytics
 */

import { Router } from "express";
import { handleGetRepos } from "../services/github-api.js";
import { handleGetRepoInsights } from "../services/repo-insights.js";
import { handleGetRepoDetail } from "../services/repo-detail-api.js";

export const reposRoutes = Router();

reposRoutes.get("/", handleGetRepos);
reposRoutes.get("/insights", handleGetRepoInsights);
reposRoutes.get("/detail", handleGetRepoDetail);
import { createRepository, inviteCollaborator } from "../services/repo-management.js";

reposRoutes.post("/", createRepository);
reposRoutes.put("/:owner/:repo/collaborators", inviteCollaborator);
