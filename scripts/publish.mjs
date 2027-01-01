import { execFileSync } from "node:child_process"
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { tmpdir } from "node:os"

// Keep Git's hook environment out of the temporary build and release repositories.
const env = { ...process.env }
for (const key of execFileSync("git", ["rev-parse", "--local-env-vars"], { encoding: "utf8" }).trim().split("\n")) {
  delete env[key]
}

function git(cwd, ...args) {
  return execFileSync("git", args, { env, cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim()
}

const origin = git(".", "remote", "get-url", "--push", "origin")
if (!/^(https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)hee-dongdong\/hee-dongdong(?:\.git)?$/.test(origin)) {
  throw new Error("Expected hee-dongdong/hee-dongdong as origin.")
}
const root = origin.replace(/\/hee-dongdong(?:\.git)?$/, "/hee-dongdong.github.io.git")
const sha = process.argv[2] || git(".", "rev-parse", "refs/remotes/origin/main")
function checkSource() {
  const remote = git(".", "ls-remote", "--exit-code", origin, "refs/heads/main").split(/\s/)[0]
  if (remote !== sha) throw new Error("The source has changed. Fetch origin and deploy the latest main.")
}

checkSource()
const build = mkdtempSync(join(tmpdir(), "homepage-"))
try {
  console.log("Building pushed commit " + sha.slice(0, 8))
  const archive = execFileSync("git", ["archive", "--format=tar", sha], { env, maxBuffer: 64 * 1024 * 1024 })
  execFileSync("tar", ["-xf", "-"], { cwd: build, input: archive, env })
  for (const args of [["ci", "--prefer-offline", "--no-audit", "--no-fund"], ["run", "build"]]) {
    execFileSync("npm", args, { cwd: build, env, stdio: "inherit", shell: process.platform === "win32" })
  }

  const dist = join(build, "dist")
  if (!existsSync(join(dist, "index.html"))) throw new Error("Missing site entry point.")
  writeFileSync(join(dist, ".nojekyll"), "")
  const release = (...args) => git(dist, ...args)
  release("init", "--quiet")
  release("add", "--force", "--all")
  const tree = release("write-tree")
  const message = "Publish homepage from " + sha
  for (const [url, branch] of [[root, "main"], [origin, "gh-pages"]]) {
    const ref = "refs/heads/" + branch
    release("fetch", "--quiet", "--no-tags", "--depth=1", url, ref)
    const parent = release("rev-parse", "FETCH_HEAD")
    if (release("log", "-1", "--format=%s", parent) === message && release("rev-parse", parent + "^{tree}") === tree) continue
    // Never replace a branch that has been repurposed for source files.
    release("cat-file", "-e", parent + ":.nojekyll")
    release("cat-file", "-e", parent + ":index.html")
    const commit = release("-c", "user.name=Heedong Kim", "-c", "user.email=38523621+hee-dongdong@users.noreply.github.com",
      "commit-tree", tree, "-p", parent, "-m", message)
    checkSource()
    release("push", url, commit + ":" + ref)
  }
  console.log("Submitted both sites to GitHub Pages.")
} finally {
  rmSync(build, { recursive: true, force: true })
}
