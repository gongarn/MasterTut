import { execFileSync } from "node:child_process";

export default function setup() {
  execFileSync("pnpm", ["exec", "prisma", "db", "push", "--skip-generate"], {
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
    stdio: "ignore",
  });
}
