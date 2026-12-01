// @vitest-environment node
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const webRoot = path.resolve(__dirname, "../..");
const scriptSource = path.join(webRoot, "scripts", "release-ghcr.sh");
const repoName = "ghcr.io/example/clarify-web";
const temps: string[] = [];

// A throwaway git repository with its own copy of the script and a docker stub, so no test can reach a registry.
function makeRepo(): { dir: string; env: NodeJS.ProcessEnv; git: (...args: string[]) => void } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "clarify-release-"));
  temps.push(dir);
  fs.mkdirSync(path.join(dir, "scripts"));
  fs.copyFileSync(scriptSource, path.join(dir, "scripts", "release-ghcr.sh"));
  const bin = path.join(dir, ".bin");
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, "docker"), "#!/bin/sh\necho docker-stub-called >&2\nexit 99\n", { mode: 0o755 });
  fs.writeFileSync(path.join(dir, ".gitignore"), ".bin/\n.docker-config/\n");
  const dockerConfig = path.join(dir, ".docker-config");
  fs.mkdirSync(dockerConfig);
  const env = {
    ...process.env,
    PATH: `${bin}:${process.env.PATH ?? ""}`,
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_CONFIG_NOSYSTEM: "1",
    // Even if the stub were bypassed, a real docker would find no daemon and no registry credentials.
    DOCKER_HOST: "unix:///nonexistent/docker.sock",
    DOCKER_CONFIG: dockerConfig,
  };
  const git = (...args: string[]) => {
    execFileSync(
      "git",
      ["-c", "user.name=release-test", "-c", "user.email=release-test@example.invalid", "-c", "commit.gpgsign=false", "-c", "tag.gpgsign=false", ...args],
      { cwd: dir, env, stdio: "pipe" },
    );
  };
  git("init", "-q", "-b", "main");
  git("add", ".");
  git("commit", "-q", "-m", "first");
  return { dir, env, git };
}

function runRelease(dir: string, env: NodeJS.ProcessEnv, ...args: string[]) {
  return spawnSync("bash", [path.join(dir, "scripts", "release-ghcr.sh"), ...args, "--repo", repoName], {
    cwd: dir,
    env,
    encoding: "utf8",
  });
}

afterEach(() => {
  for (const dir of temps.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("GHCR release guard rails (SPEC-CLARIFY-2026-11-30-003 R8)", () => {
  it("refuses to push from a tree with uncommitted changes (R8.a)", () => {
    const { dir, env, git } = makeRepo();
    git("tag", "v0.3.0");
    fs.writeFileSync(path.join(dir, "dirty.txt"), "uncommitted\n");
    const result = runRelease(dir, env, "0.3.0", "--push", "--dry-run");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/uncommitted/i);
    expect(result.stdout).not.toContain("Dry-run command");
  });

  it("moves latest and X.Y only for the highest released version (R8.b)", () => {
    const { dir, env, git } = makeRepo();
    git("tag", "v0.2.0");
    git("commit", "-q", "--allow-empty", "-m", "hotfix");
    git("tag", "v0.1.6");
    const hotfix = runRelease(dir, env, "0.1.6", "--push", "--dry-run");
    expect(hotfix.status).toBe(0);
    expect(hotfix.stdout).toContain(`${repoName}:0.1.6`);
    expect(hotfix.stdout).not.toContain(`${repoName}:latest`);
    expect(hotfix.stdout).not.toContain(`${repoName}:0.1\n`);

    git("commit", "-q", "--allow-empty", "-m", "next");
    git("tag", "v0.3.0");
    const newest = runRelease(dir, env, "0.3.0", "--push", "--dry-run");
    expect(newest.status).toBe(0);
    expect(newest.stdout).toContain(`${repoName}:latest`);
    expect(newest.stdout).toContain(`${repoName}:0.3\n`);
    expect(newest.stdout).toContain("linux/amd64,linux/arm64");
    expect(newest.stdout).toMatch(/Registry check:\s+skipped \(--dry-run\)/);
    expect(newest.stderr).not.toContain("docker-stub-called");
  });

  it("refuses to push a version whose git tag is not on HEAD, and never calls the registry in dry-run (R8.e)", () => {
    const { dir, env } = makeRepo();
    const result = runRelease(dir, env, "0.3.0", "--push", "--dry-run");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/v0\.3\.0/);
    expect(result.stderr).not.toContain("docker-stub-called");
  });

  it("pushes only when the registry says the version is absent, and fails closed on any other registry error (F2)", () => {
    for (const [inspect, expectPush, message] of [
      ["echo 'ERROR: ghcr.io/example/clarify-web:0.3.0: not found' >&2; exit 1", true, ""],
      ["echo 'ERROR: unexpected status from HEAD request: 401 Unauthorized' >&2; exit 1", false, "could not check"],
      ["echo 'Name: ghcr.io/example/clarify-web:0.3.0'; exit 0", false, "already exists"],
    ] as const) {
      const { dir, env, git } = makeRepo();
      git("tag", "v0.3.0");
      fs.writeFileSync(
        path.join(dir, ".bin", "docker"),
        `#!/bin/sh\nif [ "$1 $2 $3" = "buildx imagetools inspect" ]; then ${inspect}; fi\necho "docker-build-stub $*"\nexit 0\n`,
        { mode: 0o755 },
      );
      const result = runRelease(dir, env, "0.3.0", "--push");
      if (expectPush) {
        expect(result.status).toBe(0);
        expect(result.stdout).toContain("docker-build-stub buildx build");
      } else {
        expect(result.status).not.toBe(0);
        expect(result.stderr).toContain(message);
        expect(result.stdout).not.toContain("docker-build-stub buildx build");
      }
    }
  });

  it("stops make ghcr-push without an explicit VERSION (R8.d)", () => {
    const { env } = makeRepo();
    const result = spawnSync("make", ["-s", "ghcr-push"], { cwd: webRoot, env, encoding: "utf8" });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/VERSION/);
    expect(result.stderr).not.toContain("docker-stub-called");
  });

  it("leaves the push to the owner: no workflow logs in to a registry, pushes an image or keeps credentials", () => {
    const folder = path.join(webRoot, ".github", "workflows");
    const workflows = fs.readdirSync(folder).filter((name) => /\.ya?ml$/.test(name));
    expect(workflows).toEqual(["ci.yml"]);
    for (const name of workflows) {
      const text = fs.readFileSync(path.join(folder, name), "utf8");
      expect(text).toMatch(/^permissions:\n {2}contents: read$/m);
      expect(text).not.toMatch(/:\s*write\b/);
      expect(text).not.toMatch(/docker\/login-action|ghcr\.io|--push|GITHUB_TOKEN|secrets\./);
      const uses = [...text.matchAll(/uses:\s*(\S+)/g)].map((match) => match[1] ?? "");
      expect(uses.length).toBeGreaterThan(0);
      for (const action of uses) expect(action).toMatch(/^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/);
      const checkouts = uses.filter((action) => action.startsWith("actions/checkout@")).length;
      expect(text.match(/persist-credentials: false/g)?.length ?? 0).toBe(checkouts);
    }
    const ci = fs.readFileSync(path.join(folder, "ci.yml"), "utf8");
    expect(ci).toContain("make check");
    expect(ci).toContain("./scripts/smoke-image.sh");
    const workspace = fs.readFileSync(path.join(webRoot, "pnpm-workspace.yaml"), "utf8");
    expect(workspace).not.toContain("minimumReleaseAgeExclude");
  });
});
