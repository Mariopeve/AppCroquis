import { useState, useCallback } from 'react';

/**
 * Generic history hook using the past/present/future pattern.
 * Provides immutable undo/redo for any serializable state.
 */
export function useHistory<T>(initialState: T) {
  const [history, setHistory] = useState({
    past: [] as T[],
    present: initialState,
    future: [] as T[],
  });

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const undo = useCallback(() => {
    setHistory((curr) => {
      if (curr.past.length === 0) return curr;

      const previous = curr.past[curr.past.length - 1];
      const newPast = curr.past.slice(0, curr.past.length - 1);

      return {
        past: newPast,
        present: previous,
        future: [curr.present, ...curr.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((curr) => {
      if (curr.future.length === 0) return curr;

      const next = curr.future[0];
      const newFuture = curr.future.slice(1);

      return {
        past: [...curr.past, curr.present],
        present: next,
        future: newFuture,
      };
    });
  }, []);

  const push = useCallback((newPresent: T | ((prev: T) => T)) => {
    setHistory((curr) => {
      const nextPresent = typeof newPresent === 'function'
        ? (newPresent as (prev: T) => T)(curr.present)
        : newPresent;

      // Don't push if the state hasn't meaningfully changed
      if (nextPresent === curr.present) return curr;

      return {
        past: [...curr.past, curr.present],
        present: nextPresent,
        future: [], // New action clears redo history
      };
    });
  }, []);

  const replace = useCallback((newPresent: T) => {
    setHistory((curr) => ({
      ...curr,
      present: newPresent,
    }));
  }, []);

  return {
    state: history.present,
    push,
    replace,
    undo,
    redo,
    canUndo,
    canRedo,
  };
}