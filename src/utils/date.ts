import { execSync } from 'node:child_process';

export function gitFirstCommitDate(filePath: string): Date | null {
  try {
    const out = execSync(`git log --diff-filter=A --follow --format=%aI -1 -- "${filePath}"`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (!out) return null;
    return new Date(out);
  } catch {
    return null;
  }
}
