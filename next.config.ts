import type { NextConfig } from "next";
import path from "node:path";

export default { output: "standalone", outputFileTracingRoot: path.join(__dirname) } satisfies NextConfig;
