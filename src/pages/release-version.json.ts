import type { APIRoute } from 'astro';
import { execFileSync } from 'node:child_process';

export const GET: APIRoute = () => {
  const sha = process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  return new Response(JSON.stringify({ sha }), { headers: { 'Content-Type': 'application/json' } });
};
