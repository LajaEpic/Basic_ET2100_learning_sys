#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const PROGRESS_PATH = path.join(ROOT, "docs", "PROGRESS.md");
const CURRICULUM_DIR = path.join(ROOT, "src", "data", "curriculum");
const EXERCISES_DIR = path.join(ROOT, "src", "data", "exercises");

function countDataEntries(dirPath) {
  if (!fs.existsSync(dirPath)) return 0;
  let count = 0;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      count += countDataEntries(fullPath);
    } else if (entry.isFile() && entry.name.endsWith(".json")) {
      try {
        const parsed = JSON.parse(fs.readFileSync(fullPath, "utf8"));
        count += Array.isArray(parsed) ? parsed.length : 1;
      } catch {
        count += 1;
      }
    } else if (
      entry.isFile() &&
      /^ch\d+.*\.ts$/i.test(entry.name) &&
      dirPath === EXERCISES_DIR
    ) {
      const content = fs.readFileSync(fullPath, "utf8");
      const matches = content.match(/\bid:\s*["']ex-/g);
      if (matches) {
        count += matches.length;
      }
    }
  }
  return count;
}

function getLatestCommit() {
  try {
    const out = execSync('git log -1 --format="%h - %s (%ci)"', {
      cwd: ROOT,
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    return out || "Chưa có commit";
  } catch {
    return "Chưa có commit";
  }
}

function formatTimestamp(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function main() {
  if (!fs.existsSync(PROGRESS_PATH)) {
    console.error("Không tìm thấy docs/PROGRESS.md");
    process.exit(1);
  }

  const original = fs.readFileSync(PROGRESS_PATH, "utf8");
  const lines = original.split(/\r?\n/);

  const sessions = [];
  let currentSession = null;
  let totalTasks = 0;
  let doneTasks = 0;

  for (const line of lines) {
    const sessionMatch = line.match(/^##\s+Phiên\s+(\d+)/i);
    if (sessionMatch) {
      currentSession = { num: Number(sessionMatch[1]), total: 0, done: 0 };
      sessions.push(currentSession);
      continue;
    }
    const taskMatch = line.match(/^\s*-\s+\[([ xX\/])\]\s+/);
    if (taskMatch && currentSession) {
      currentSession.total += 1;
      totalTasks += 1;
      if (taskMatch[1].toLowerCase() === "x") {
        currentSession.done += 1;
        doneTasks += 1;
      }
    }
  }

  const totalPct = totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);
  const sessionSummary = sessions
    .map((s) => {
      const pct = s.total === 0 ? 0 : Math.round((s.done / s.total) * 100);
      return `Phiên ${s.num}: \`${pct}%\``;
    })
    .join(" | ");

  let updated = original;

  // Cập nhật các dòng phần trăm trong LIVE_STATUS mà không ghi đè trạng thái thủ công khác
  updated = updated.replace(
    /^-\s+\*\*Tổng tiến độ dự án\*\*:\s+.*$/m,
    `- **Tổng tiến độ dự án**: \`${totalPct}%\` (${doneTasks}/${totalTasks} tasks hoàn thành)`
  );
  updated = updated.replace(
    /^-\s+\*\*Tiến độ từng phiên\*\*:\s+.*$/m,
    `- **Tiến độ từng phiên**: ${sessionSummary}`
  );

  // Cập nhật khối AUTO_TELEMETRY
  const lessonCount = countDataEntries(CURRICULUM_DIR);
  const exerciseCount = countDataEntries(EXERCISES_DIR);
  const latestCommit = getLatestCommit();
  const timestamp = formatTimestamp(new Date());

  const telemetryBlock = [
    "<!-- AUTO_TELEMETRY_START -->",
    `- **Cập nhật lần cuối**: ${timestamp}`,
    `- **Commit gần nhất**: ${latestCommit}`,
    `- **Số bài học (\`src/data/curriculum/\`)**: ${lessonCount}`,
    `- **Số bài tập (\`src/data/exercises/\`)**: ${exerciseCount}`,
    "<!-- AUTO_TELEMETRY_END -->",
  ].join("\n");

  const telemetryRegex =
    /<!-- AUTO_TELEMETRY_START -->[\s\S]*?<!-- AUTO_TELEMETRY_END -->/;
  if (telemetryRegex.test(updated)) {
    updated = updated.replace(telemetryRegex, telemetryBlock);
  } else {
    updated = `${updated.trimEnd()}\n\n${telemetryBlock}\n`;
  }

  if (updated !== original) {
    fs.writeFileSync(PROGRESS_PATH, updated, "utf8");
    console.log(
      `[sync-progress] Đã đồng bộ: ${totalPct}% (${doneTasks}/${totalTasks}), ${lessonCount} bài học, ${exerciseCount} bài tập.`
    );
  } else {
    console.log(`[sync-progress] Không có thay đổi (${totalPct}%).`);
  }
}

main();
