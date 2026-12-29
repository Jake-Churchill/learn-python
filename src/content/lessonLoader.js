const contentBySlug = new Map();

// Returns the same promise for a lesson every time, as React's `use` requires. That includes
// a failed one: a new promise on each render would leave the page loading forever.
export function loadLessonContent(lesson) {
  if (!contentBySlug.has(lesson.slug)) {
    contentBySlug.set(
      lesson.slug,
      lesson.load().then((module) => module.default)
    );
  }
  return contentBySlug.get(lesson.slug);
}
