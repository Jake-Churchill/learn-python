import { Suspense } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { PyodideProvider } from "./hooks/PyodideProvider.jsx";
import Home from "./pages/Home.jsx";
import Lesson from "./pages/Lesson.jsx";

const loadFailed = (
  <p className="bg-paper p-8 font-body text-ink">
    This page couldn't load. Check your connection, then reload the page.
  </p>
);

export function AppRoutes() {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary fallback={loadFailed} resetKey={pathname}>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lessons/:slug" element={<Lesson />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <PyodideProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </PyodideProvider>
  );
}
