// @vitest-environment node
import { describe, it, expect } from "vitest";
import { lessonIndex } from "virtual:lesson-index";
import { lessons } from "./courses/python-core/lessonIndex.js";
import { getExerciseIds } from "./lessonUtils.js";

describe("generated lesson index", () => {
  it("lists every lesson in course order with its title, unit and exercise ids", () => {
    expect(lessonIndex.map(({ load: _load, ...meta }) => meta)).toEqual(
      lessons.map((lesson) => ({
        slug: lesson.slug,
        title: lesson.title,
        unit: lesson.unit,
        exerciseIds: getExerciseIds(lesson),
      }))
    );
  });

  it("loads the matching content for every lesson", async () => {
    const loaded = await Promise.all(lessonIndex.map(({ load }) => load()));
    expect(loaded.map((module) => module.default)).toEqual(lessons);
  });
});
