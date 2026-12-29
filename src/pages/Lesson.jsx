import { use, useEffect } from "react";
import { useParams } from "react-router-dom";
import { lessonIndex as lessons } from "virtual:lesson-index";
import { loadLessonContent } from "../content/lessonLoader.js";
import { usePyodideContext } from "../hooks/PyodideProvider.jsx";
import { useProgress } from "../hooks/useProgress.js";
import { blockRegistry } from "../blocks/registry.js";
import LessonLayout from "../components/LessonLayout.jsx";

export default function Lesson() {
  const { slug } = useParams();
  const entry = lessons.find((l) => l.slug === slug);

  if (!entry) {
    return <p className="bg-paper p-8 font-body text-ink">Lesson not found.</p>;
  }
  return <LessonPage entry={entry} />;
}

function LessonPage({ entry }) {
  const { slug } = entry;
  const lesson = use(loadLessonContent(entry));
  const { progress, markExerciseComplete } = useProgress();
  const { start } = usePyodideContext();

  useEffect(() => start(), [start]);

  return (
    <LessonLayout lessons={lessons} progress={progress} currentSlug={slug}>
      <h1 className="mb-6 font-mono text-2xl font-semibold tracking-tight text-indigo">
        {lesson.title}
      </h1>
      {lesson.blocks.map((block, i) => {
        const Component = blockRegistry[block.type];
        if (!Component) {
          return (
            <p key={`${lesson.slug}-${i}`} className="my-4 font-mono text-sm text-rust">
              Unknown block type: {block.type}
            </p>
          );
        }
        return (
          <Component
            key={`${lesson.slug}-${i}`}
            {...block}
            lessonSlug={lesson.slug}
            onExercisePass={markExerciseComplete}
          />
        );
      })}
    </LessonLayout>
  );
}
