import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { createPyodideClient } from "./pyodideClient.js";

export const PyodideContext = createContext({
  status: "loading",
  run: async () => ({ stdout: "", stderr: "Pyodide not ready" }),
  start: () => {},
});

export function usePyodideContext() {
  return useContext(PyodideContext);
}

const RUN_TIMEOUT_MS = 8000;

function spawnWorkerAndClient(onStatusChange) {
  const worker = new Worker(new URL("../worker/pyodideWorker.js", import.meta.url), {
    type: "module",
  });
  const client = createPyodideClient(worker);
  const unsubscribe = client.onStatusChange(onStatusChange);
  return { worker, client, unsubscribe };
}

// Python is a large download, so it starts when a lesson first calls `start`,
// then keeps running while the visitor moves between pages.
export function PyodideProvider({ children }) {
  const [started, setStarted] = useState(false);
  const stateRef = useRef(null);
  const [status, setStatus] = useState("loading");

  const start = useCallback(() => setStarted(true), []);

  useEffect(() => {
    if (!started) return undefined;
    const spawned = spawnWorkerAndClient(setStatus);
    stateRef.current = spawned;
    setStatus(spawned.client.getStatus());

    return () => {
      spawned.unsubscribe();
      spawned.worker.terminate();
    };
  }, [started]);

  const run = useCallback((code, options) => {
    const current = stateRef.current;
    if (!current) {
      return Promise.resolve({ stdout: "", stderr: "Pyodide not ready" });
    }

    return Promise.race([
      current.client.run(code, options).then((result) => ({ ...result, timedOut: false })),
      new Promise((resolve) => {
        setTimeout(() => resolve({ timedOut: true }), RUN_TIMEOUT_MS);
      }),
    ]).then((result) => {
      if (!result.timedOut) {
        return result;
      }
      current.unsubscribe();
      current.worker.terminate();
      const next = spawnWorkerAndClient(setStatus);
      stateRef.current = next;
      setStatus(next.client.getStatus());
      return {
        stdout: "",
        stderr:
          "Timed out after 8 seconds — check for an infinite loop. Python has been restarted; try again once it says \"ready\".",
      };
    });
  }, []);

  return <PyodideContext.Provider value={{ status, run, start }}>{children}</PyodideContext.Provider>;
}
