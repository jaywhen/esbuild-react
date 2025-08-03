const esbuild = require("esbuild");
const fs = require("fs");
const path = require("path");

const outdir = "dist";

function htmlPlugin() {
  return {
    name: "html-plugin",
    setup(build) {
      build.onEnd(async (result) => {
        if (result.errors.length > 0) return;

        const htmlPath = path.join(process.cwd(), "index.html");
        let html = fs.readFileSync(htmlPath, "utf8");

        const files = fs.readdirSync(outdir);
        const cssFiles = files.filter((f) => f.endsWith(".css"));
        const jsFiles = files.filter((f) => f.endsWith(".js"));

        cssFiles.forEach((cssFile) => {
          const cssLink = `<link rel="stylesheet" href="/${cssFile}">`;
          html = html.replace("</head>", `  ${cssLink}\n  </head>`);
        });

        jsFiles.forEach((jsFile) => {
          const scriptTag = `<script type="module" src="/${jsFile}"></script>`;
          html = html.replace("</body>", `  ${scriptTag}\n  </body>`);
        });

        html = html.replace(
          /<script type="module" src="\/src\/main\.tsx"><\/script>/g,
          ""
        );

        fs.writeFileSync(path.join(outdir, "index.html"), html);
      });
    },
  };
}

async function startDev() {
  const ctx = await esbuild.context({
    entryPoints: ["src/main.tsx"],
    bundle: true,
    outdir,
    sourcemap: true,
    minify: false,
    splitting: true,
    format: "esm",
    target: ["es2020"],
    define: {
      "process.env.NODE_ENV": '"development"',
    },
    loader: {
      ".ts": "ts",
      ".tsx": "tsx",
      ".js": "jsx",
      ".json": "json",
      ".css": "css",
    },
    jsx: "automatic",
    jsxDev: true,
    banner: {
      js: 'new EventSource("/esbuild").addEventListener("change", () => location.reload());',
    },
    logLevel: "info",
    plugins: [htmlPlugin()],
  });

  await ctx.watch();

  if (!fs.existsSync(outdir)) {
    fs.mkdirSync(outdir);
  }

  fs.copyFileSync("index.html", path.join(outdir, "index.html"));

  const { port } = await ctx.serve({
    servedir: outdir,
    port: 3000,
  });

  console.log(`✅ Dev server running at http://localhost:${port}`);
}

async function build() {
  try {
    await esbuild.build({
      entryPoints: ["src/main.tsx"],
      bundle: true,
      outdir,
      sourcemap: true,
      minify: true,
      splitting: true,
      format: "esm",
      target: ["es2020"],
      define: {
        "process.env.NODE_ENV": '"production"',
      },
      loader: {
        ".ts": "ts",
        ".tsx": "tsx",
        ".js": "jsx",
        ".json": "json",
        ".css": "css",
      },
      jsx: "automatic",
      jsxDev: false,
      logLevel: "info",
      plugins: [htmlPlugin()],
    });

    console.log("✅ Production build completed!");
  } catch (error) {
    console.error("❌ Build failed:", error);
    process.exit(1);
  }
}

const mode = process.argv[2];
if (mode === "build") {
  build();
} else {
  startDev();
}
