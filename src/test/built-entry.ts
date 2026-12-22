import { readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

/*
 * Reads what tsup put in a dist file. `npm run compile` writes dist/ before the tests in .husky/pre-push and in
 * publish.yml, and a release tag carries the dist/ it was built with (tag-dist-gate).
 */

const REPO = resolve(__dirname, "../..");
const DIST = join(REPO, "dist");

/** The text of dist/<name>. */
export function readDist(name: string): string {
  return readFileSync(join(DIST, name), "utf8");
}

/** Every source file with code in dist/<name>, from its source map, as a path in the repo ("src/lib/cn.ts"). */
export function sourcesOf(name: string): string[] {
  const map = JSON.parse(readDist(`${name}.map`)) as { sources?: unknown };
  if (!Array.isArray(map.sources) || map.sources.length === 0) throw new Error(`dist/${name}.map names no sources`);
  return map.sources.map((s) => relative(REPO, resolve(dirname(join(DIST, name)), String(s)))).sort();
}

/** A file of the repo, by the path `sourcesOf` gives. */
export function readRepoFile(path: string): string {
  return readFileSync(join(REPO, path), "utf8");
}
