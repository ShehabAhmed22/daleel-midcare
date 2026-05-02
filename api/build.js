const esbuild = require("esbuild");
const fs = require("fs-extra");
const path = require("path");

async function build() {
  // Build with esbuild
  await esbuild.build({
    entryPoints: ["./server.js"],
    bundle: true,
    platform: "node",
    target: "node18",
    outdir: "dist",
    format: "cjs",
    minify: true,
    sourcemap: true,
    external: ["@prisma/client", ".prisma/client", "bcrypt", "prisma"],
    logLevel: "info",
  });

  // Copy prisma folder
  await fs.copy(
    path.join(__dirname, "prisma"),
    path.join(__dirname, "dist", "prisma"),
  );

  // Copy .env file
  await fs.copy(
    path.join(__dirname, ".env"),
    path.join(__dirname, "dist", ".env"),
  );

  console.log("✅ Build completed successfully!");
}

build().catch((error) => {
  console.error("❌ Build failed:", error);
  process.exit(1);
});
