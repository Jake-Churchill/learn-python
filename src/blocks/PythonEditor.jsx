import { lazy, Suspense } from "react";
import ErrorBoundary from "../components/ErrorBoundary.jsx";

const CodeMirrorEditor = lazy(() => import("./CodeMirrorEditor.jsx"));

// Shown while CodeMirror downloads, and kept as a working editor if it can't.
// The spacing copies CodeMirror's, so the page doesn't move when it takes over.
function PlainEditor({ value, onChange }) {
  return (
    <textarea
      aria-label="Python code"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      rows={value.split("\n").length}
      wrap="off"
      spellCheck={false}
      className="plain-editor"
    />
  );
}

export default function PythonEditor(props) {
  const plain = <PlainEditor {...props} />;
  return (
    <ErrorBoundary fallback={plain}>
      <Suspense fallback={plain}>
        <CodeMirrorEditor {...props} />
      </Suspense>
    </ErrorBoundary>
  );
}
