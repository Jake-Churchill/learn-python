import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { brotliCompress, constants, gzip } from "node:zlib";

const gzipAsync = promisify(gzip);
const brotliAsync = promisify(brotliCompress);

// Writes a .gz and a .br copy next to every built script and stylesheet. The rules in
// public/.htaccess serve them, because the host's own compression is much weaker.
export function precompressPlugin() {
  let assetsDir;
  return {
    name: "precompress-assets",
    apply: "build",
    configResolved(config) {
      assetsDir = path.resolve(config.root, config.build.outDir, config.build.assetsDir);
    },
    async closeBundle() {
      const names = (await readdir(assetsDir)).filter((name) => /\.(js|css)$/.test(name));
      await Promise.all(
        names.map(async (name) => {
          const file = path.join(assetsDir, name);
          const source = await readFile(file);
          await writeFile(`${file}.gz`, await gzipAsync(source, { level: 9 }));
          await writeFile(
            `${file}.br`,
            await brotliAsync(source, {
              params: {
                [constants.BROTLI_PARAM_QUALITY]: 11,
                [constants.BROTLI_PARAM_SIZE_HINT]: source.length,
              },
            })
          );
        })
      );
    },
  };
}
