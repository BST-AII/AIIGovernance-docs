/* 从 Wildskills 生成 Skill 目录页的数据 app/wildskills-data.ts。
 *
 *   npm run sync:wildskills -- --repo ../Wildskills            # 写文件
 *   npm run sync:wildskills -- --repo ../Wildskills --check    # 只比对，不一致退出 1
 *   npm run sync:wildskills -- --repo ../Wildskills --ref <提交或分支>
 *
 * 用 git 读，不读工作目录：默认读 origin/main，发版前核对的就是 main。本机没合并的分支、
 * 没提交的改动都不会混进来。external/ 下的嵌套仓按 Wildskills 记的那个提交读，嵌套仓没检出时
 * 直接报错，不悄悄少列一半技能。
 *
 * 哪些目录算技能、同名时用哪个，和安装器、治理框架接技能时一样：
 *   skills/<名>/SKILL.md、skills/<组>/<名>/SKILL.md、external/<仓>/SKILL.md、
 *   external/<仓>/<插件>/skills/<名>/SKILL.md；同名时 skills/ 压 external/。
 * 类别：skills/<组>/ 下的用组名，skills/ 下单独一层的用技能名，external 插件的用插件名，
 * external 仓根上的叫 external。只取 frontmatter 的 name、description。
 */

import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const OUTPUT = new URL("../app/wildskills-data.ts", import.meta.url);
const SOURCE = "https://github.com/BST-AII/Wildskills/blob/main/";

function args() {
  const options = { repo: null, ref: "origin/main", check: false };
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--repo") options.repo = argv[++i];
    else if (argv[i] === "--ref") options.ref = argv[++i];
    else if (argv[i] === "--check") options.check = true;
    else throw new Error(`不认识的参数 ${argv[i]}`);
  }
  if (!options.repo) throw new Error("要给 --repo <Wildskills 目录>");
  return options;
}

const git = (repo, ...rest) => execFileSync("git", ["-C", repo, ...rest],
  { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

/** 一个仓在某个提交下的文件：{路径: blob 或 gitlink 提交}。 */
function tree(repo, ref) {
  const entries = new Map();
  for (const line of git(repo, "ls-tree", "-r", "--full-tree", ref).split("\n")) {
    if (!line) continue;
    const [meta, path] = line.split("\t");
    const [mode, type, object] = meta.split(" ");
    entries.set(path, { mode, type, object });
  }
  return entries;
}

/* frontmatter 里的一个标量：普通、带引号、> 或 | 块。只认顶格的键（metadata 下面的不管）。 */
function scalar(front, key) {
  const lines = front.split("\n");
  const at = lines.findIndex((line) => line.startsWith(`${key}:`));
  if (at < 0) return "";
  const head = lines[at].slice(key.length + 1).trim();
  const block = /^[>|][-+]?$/.test(head);
  const body = [];
  for (const line of lines.slice(at + 1)) {
    if (line.trim() && !/^\s/.test(line)) break;
    body.push(line.trim());
  }
  if (block) {
    const text = head.startsWith("|") ? body.join("\n") : body.filter(Boolean).join(" ");
    return text.trim();
  }
  let value = [head, ...body].filter(Boolean).join(" ");
  const quote = value[0];
  if ((quote === '"' || quote === "'") && value.endsWith(quote) && value.length > 1) {
    value = value.slice(1, -1);
    value = quote === '"' ? value.replace(/\\"/g, '"').replace(/\\n/g, "\n") : value.replace(/''/g, "'");
  }
  return value.trim();
}

function readSkill(text) {
  const normalized = text.replace(/\r\n/g, "\n");
  const match = /^---[ \t]*\n([\s\S]*?)\n---/.exec(normalized);
  const front = match ? match[1] : "";
  return { name: scalar(front, "name"), description: scalar(front, "description") };
}

function collect(repo, ref) {
  const files = tree(repo, ref);
  const found = [];
  const show = (dir, rev, path) => git(dir, "show", `${rev}:${path}`);
  for (const [path, entry] of files) {
    const parts = path.split("/");
    if (entry.type !== "blob" || parts.at(-1) !== "SKILL.md") continue;
    if (parts[0] !== "skills" || (parts.length !== 3 && parts.length !== 4)) continue;
    // skills/<名>/SKILL.md 用技能名，skills/<组>/<名>/SKILL.md 用组名：都是第二段
    found.push({ path, category: parts[1], layer: 0, text: () => show(repo, ref, path) });
  }
  for (const [path, entry] of files) {
    if (entry.type !== "commit" || !path.startsWith("external/")) continue;
    const nested = resolve(repo, path);
    try {
      git(nested, "cat-file", "-e", `${entry.object}^{commit}`);
    } catch {
      throw new Error(`嵌套仓 ${path} 没检出或没有提交 ${entry.object.slice(0, 10)}。`
        + `先在 Wildskills 里 git submodule update --init，再跑这个脚本。`);
    }
    for (const [inner, innerEntry] of tree(nested, entry.object)) {
      const parts = inner.split("/");
      if (innerEntry.type !== "blob" || parts.at(-1) !== "SKILL.md") continue;
      let category = null;
      if (parts.length === 1) category = "external";
      else if (parts.length === 4 && parts[1] === "skills") category = parts[0];
      if (!category) continue;
      found.push({ path: `${path}/${inner}`, category, layer: 1,
        text: () => show(nested, entry.object, inner) });
    }
  }
  const byName = new Map();
  for (const item of found.sort((a, b) => a.layer - b.layer || (a.path < b.path ? -1 : 1))) {
    const skill = readSkill(item.text());
    const name = skill.name || item.path.split("/").at(-2);
    if (byName.has(name)) continue;
    byName.set(name, { name, description: skill.description, category: item.category,
      path: item.path, href: SOURCE + item.path });
  }
  return [...byName.values()].sort((a, b) => (a.path < b.path ? -1 : 1));
}

function render(skills) {
  return "// Generated from BST-AII/Wildskills SKILL.md frontmatter.\n"
    + "export type WildSkill = { name: string; description: string; category: string; path: string; href: string };\n"
    + `export const wildSkills: WildSkill[] = ${JSON.stringify(skills, null, 2)};\n`;
}

async function main() {
  const options = args();
  const repo = resolve(options.repo);
  const commit = git(repo, "rev-parse", options.ref).trim();
  const skills = collect(repo, options.ref);
  const text = render(skills);
  const current = await readFile(OUTPUT, "utf8").catch(() => "");
  const categories = new Set(skills.map((skill) => skill.category));
  const summary = `Wildskills ${options.ref}（${commit.slice(0, 10)}）：${skills.length} 个技能，${categories.size} 个类别`;
  if (options.check) {
    if (current.replace(/\r\n/g, "\n") !== text) {
      process.stderr.write(`${summary}\napp/wildskills-data.ts 和技能库对不上，跑一次 npm run sync:wildskills -- --repo ${options.repo}\n`);
      process.exit(1);
    }
    process.stdout.write(`${summary}；app/wildskills-data.ts 一致\n`);
    return;
  }
  await writeFile(OUTPUT, text, "utf8");
  process.stdout.write(`${summary}；已写 ${join("app", "wildskills-data.ts")}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exit(1);
});
