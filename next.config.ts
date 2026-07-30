import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build a self-contained server bundle for the Docker runtime image.
  output: "standalone",

  // better-sqlite3 ships a native .node binding; keep it external so Next
  // doesn't try to bundle it and the binary is traced into standalone output.
  serverExternalPackages: ["better-sqlite3", "nodemailer"],
};

export default nextConfig;
