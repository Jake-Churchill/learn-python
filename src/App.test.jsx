import { act, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { lessonIndex } from "virtual:lesson-index";
import { AppRoutes } from "./App.jsx";
import { PyodideProvider } from "./hooks/PyodideProvider.jsx";

vi.mock("./blocks/PythonEditor.jsx", () => ({ default: () => null }));

const workers = [];

beforeEach(() => {
  workers.length = 0;
  vi.stubGlobal(
    "Worker",
    class {
      constructor() {
        workers.push(this);
      }
      postMessage() {}
      terminate() {}
    }
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const renderAt = (path) =>
  act(async () =>
    render(
      <PyodideProvider>
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
        </MemoryRouter>
      </PyodideProvider>
    )
  );

describe("AppRoutes", () => {
  it("shows the home page without starting Python", async () => {
    await renderAt("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Learn Python");
    expect(workers).toHaveLength(0);
  });

  it("opens a lesson from its address and starts Python once", async () => {
    await renderAt("/lessons/loops");
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("for Loops");
    await waitFor(() => expect(workers).toHaveLength(1));
  });

  it("says so when the lesson does not exist", async () => {
    await renderAt("/lessons/nope");
    expect(screen.getByText("Lesson not found.")).toBeInTheDocument();
  });

  it("shows a message when a lesson's content can't be downloaded", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const entry = lessonIndex.find(({ slug }) => slug === "scope");
    vi.spyOn(entry, "load").mockRejectedValue(new Error("offline"));
    await renderAt("/lessons/scope");
    expect(await screen.findByText(/couldn't load/)).toBeInTheDocument();
  });
});
