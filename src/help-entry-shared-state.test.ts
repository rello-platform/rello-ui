// @vitest-environment node
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { readRepoFile, sourcesOf } from "./test/built-entry";

/*
 * v3.0.0: `splitting` is off in tsup.config.ts, so a module that both dist/client.js and dist/help.js use is copied into
 * both, and a page with both files has two of it. That is harmless for pure code. It is a silent bug for a React context
 * (a provider in one file, its reader in the other), a module-level store or a counter. So: nothing the two files share
 * may hold state. The two files working together is src/help-entry-built-files.test.tsx.
 */

const STATEFUL_NEW = new Set(["Map", "Set", "WeakMap", "WeakSet", "WeakRef", "EventTarget", "BroadcastChannel", "AbortController"]);
const STATEFUL_CALL = new Set(["createContext", "createRef", "createStore"]);

/** Top-level things that would be two different things in two copies of a file. */
function moduleState(path: string, text: string): string[] {
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const found: string[] = [];
  const holdsState = (node: ts.Node): string | null => {
    if (ts.isFunctionLike(node)) return null; // runs per call, not per file
    if (ts.isNewExpression(node) && STATEFUL_NEW.has(node.expression.getText(file))) return `new ${node.expression.getText(file)}`;
    if (ts.isCallExpression(node)) {
      const name = node.expression.getText(file).split(".").pop() ?? "";
      if (STATEFUL_CALL.has(name)) return `${name}()`;
    }
    return ts.forEachChild(node, (c) => holdsState(c) ?? undefined) ?? null;
  };
  for (const st of file.statements) {
    if (!ts.isVariableStatement(st)) continue;
    const constant = (st.declarationList.flags & ts.NodeFlags.Const) !== 0;
    for (const d of st.declarationList.declarations) {
      const what = constant ? (d.initializer ? holdsState(d.initializer) : null) : "let";
      if (what) found.push(`${path}: ${d.name.getText(file)} (${what})`);
    }
  }
  return found;
}

const stateIn = (paths: string[]) => paths.flatMap((p) => moduleState(p, readRepoFile(p)));

describe("what dist/client.js and dist/help.js share", () => {
  const client = sourcesOf("client.js");
  const help = new Set(sourcesOf("help.js"));
  const shared = client.filter((p) => help.has(p));

  it("is found (cn and the way there's words are in both)", () => {
    expect(shared).toContain("src/lib/cn.ts");
    expect(shared).toContain("src/lib/help-article.ts");
  });

  it("holds no React context, module-level store or counter", () => {
    expect(stateIn(shared.filter((p) => p.startsWith("src/")))).toEqual([]);
  });

  it("the only bundled package in both is slugs (constants)", () => {
    const packages = shared.filter((p) => p.startsWith("node_modules/")).map((p) => p.split("/").slice(1, 3).join("/"));
    expect(packages.filter((p) => p !== "@rello-platform/slugs")).toEqual([]);
  });

  it("control: the scan sees the state each file does keep to itself", () => {
    const own = stateIn([...help].filter((p) => p.startsWith("src/"))).join("\n");
    for (const name of ["HelpInlineContext (createContext())", "HelpStyleContext (createContext())", "HelpHomeStyleContext (createContext())", "lockCount (let)", "savedOverflow (let)", "warnedOutside (new Set)"]) {
      expect(own).toContain(name);
    }
    const theirs = stateIn(client.filter((p) => p.startsWith("src/"))).join("\n");
    for (const name of ["src/lib/corner-stack.ts: occupants (new Map)", "src/lib/corner-stack.ts: snapshot (let)", "DockContext (createContext())", "ToastContext (createContext())"]) {
      expect(theirs).toContain(name);
    }
  });
});
