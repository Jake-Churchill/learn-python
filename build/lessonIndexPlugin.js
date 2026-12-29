import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { getExerciseIds } from "../src/content/lessonUtils.js";

const COURSE_DIR = fileURLToPath(new URL("../src/content/courses/python-core/", import.meta.url));
const LESSONS_DIR = path.join(COURSE_DIR, "lessons");
const MODULE_ID = "virtual:lesson-index";
const RESOLVED_ID = `\0${MODULE_ID}`;

// The query string makes Node re-read a file that was edited while the dev server runs.
async function importFresh(file) {
  const { mtimeMs } = await stat(file);
  return import(`${pathToFileURL(file).href}?t=${mtimeMs}`);
}

// Provides `virtual:lesson-index`: what the home page and sidebar need to know about every
// lesson, plus a `load` function that fetches one lesson's content. It is generated from the
// lesson files, in lessonIndex.js order, so nothing has to be kept in sync by hand.
export function lessonIndexPlugin() {
  return {
    name: "lesson-index",
    resolveId(id) {
      return id === MODULE_ID ? RESOLVED_ID : undefined;
    },
    async load(id) {
      if (id !== RESOLVED_ID) return undefined;

      const indexFile = path.join(COURSE_DIR, "lessonIndex.js");
      this.addWatchFile(indexFile);
      const { lessons } = await importFresh(indexFile);

      const bySlug = new Map();
      for (const name of await readdir(LESSONS_DIR)) {
        if (!name.endsWith(".js")) continue;
        const file = path.join(LESSONS_DIR, name);
        this.addWatchFile(file);
        bySlug.set((await importFresh(file)).default.slug, { name, file });
      }

      const entries = lessons.map(({ slug }) => slug).map(async (slug) => {
        const source = bySlug.get(slug);
        if (!source) throw new Error(`No lesson file has the slug "${slug}"`);
        const lesson = (await importFresh(source.file)).default;
        const meta = {
          slug,
          title: lesson.title,
          unit: lesson.unit,
          exerciseIds: getExerciseIds(lesson),
        };
        const specifier = `/src/content/courses/python-core/lessons/${source.name}`;
        return `{ ...${JSON.stringify(meta)}, load: () => import(${JSON.stringify(specifier)}) }`;
      });
      return `export const lessonIndex = [\n${(await Promise.all(entries)).join(",\n")}\n];\n`;
    },
  };
}
