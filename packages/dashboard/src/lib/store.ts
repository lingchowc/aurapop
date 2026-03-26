import fs from "fs/promises";
import path from "path";
import type { AnalyzedPost, Report, ScrapeJob, FocusGroupResult } from "./types";

// Data directory — relative to project root
const DATA_DIR = path.resolve(process.cwd(), "../../data");
const POSTS_DIR = path.join(DATA_DIR, "posts");
const REPORTS_DIR = path.join(DATA_DIR, "reports");
const FOCUS_DIR = path.join(DATA_DIR, "focus-groups");

async function ensureDirs() {
  await fs.mkdir(POSTS_DIR, { recursive: true });
  await fs.mkdir(REPORTS_DIR, { recursive: true });
  await fs.mkdir(FOCUS_DIR, { recursive: true });
}

// ── Posts ────────────────────────────────────────────────

export async function getAllPosts(): Promise<AnalyzedPost[]> {
  await ensureDirs();
  const files = await fs.readdir(POSTS_DIR);
  const allPosts: AnalyzedPost[] = [];

  for (const file of files.filter((f) => f.endsWith(".json"))) {
    try {
      const data = await fs.readFile(path.join(POSTS_DIR, file), "utf-8");
      allPosts.push(...JSON.parse(data));
    } catch {
      // skip malformed files
    }
  }

  // Sort by creation date, newest first
  return allPosts.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function savePosts(posts: AnalyzedPost[], brand: string) {
  await ensureDirs();
  const filename = `${brand}-${Date.now()}.json`;
  await fs.writeFile(
    path.join(POSTS_DIR, filename),
    JSON.stringify(posts, null, 2)
  );
  return filename;
}

// ── Reports ─────────────────────────────────────────────

export async function getAllReports(): Promise<Report[]> {
  await ensureDirs();
  const files = await fs.readdir(REPORTS_DIR);
  const reports: Report[] = [];

  for (const file of files.filter((f) => f.endsWith(".json"))) {
    try {
      const data = await fs.readFile(path.join(REPORTS_DIR, file), "utf-8");
      reports.push(JSON.parse(data));
    } catch {
      // skip
    }
  }

  return reports.sort(
    (a, b) =>
      new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
  );
}

export async function getReport(id: string): Promise<Report | null> {
  const reports = await getAllReports();
  return reports.find((r) => r.id === id) ?? null;
}

export async function saveReport(report: Report) {
  await ensureDirs();
  const filename = `report-${report.id}.json`;
  await fs.writeFile(
    path.join(REPORTS_DIR, filename),
    JSON.stringify(report, null, 2)
  );
  return filename;
}

export async function deleteReport(id: string): Promise<boolean> {
  const filename = path.join(REPORTS_DIR, `report-${id}.json`);
  try {
    await fs.unlink(filename);
    return true;
  } catch {
    return false;
  }
}
// ── In-memory job tracking ──────────────────────────────

const activeJobs = new Map<string, ScrapeJob>();

export function getJob(id: string): ScrapeJob | undefined {
  return activeJobs.get(id);
}

export function setJob(job: ScrapeJob) {
  activeJobs.set(job.id, job);
}

export function getAllJobs(): ScrapeJob[] {
  return Array.from(activeJobs.values());
}

// ── Focus Groups ────────────────────────────────────────

export async function getAllFocusGroups(): Promise<FocusGroupResult[]> {
  await ensureDirs();
  const files = await fs.readdir(FOCUS_DIR);
  const results: FocusGroupResult[] = [];

  for (const file of files.filter((f) => f.endsWith(".json"))) {
    try {
      const data = await fs.readFile(path.join(FOCUS_DIR, file), "utf-8");
      results.push(JSON.parse(data));
    } catch {
      // skip
    }
  }

  return results.sort(
    (a, b) =>
      new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
  );
}

export async function saveFocusGroup(result: FocusGroupResult) {
  await ensureDirs();
  const filename = `focus-${result.id}.json`;
  await fs.writeFile(
    path.join(FOCUS_DIR, filename),
    JSON.stringify(result, null, 2)
  );
  return filename;
}
