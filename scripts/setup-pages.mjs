import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"

function git(...args) {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim()
  } catch {
    return ""
  }
}

if (existsSync(".git") && !process.env.CI &&
    /github\.com[:/]hee-dongdong\/hee-dongdong(?:\.git)?$/.test(git("remote", "get-url", "--push", "origin"))) {
  const path = git("config", "--get", "core.hooksPath")
  if (!path && !["pre-push", "reference-transaction"].some(name => existsSync(git("rev-parse", "--git-path", "hooks/" + name)))) {
    execFileSync("git", ["config", "--local", "core.hooksPath", ".githooks"])
    console.log("Enabled Pages publishing for pushes to origin/main.")
  } else if (path !== ".githooks") {
    console.warn("Existing Git hooks preserved. Use npm run deploy after pushing main.")
  }
}
