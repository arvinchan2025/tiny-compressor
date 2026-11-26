/**
 * A2 — Settings engine (Global Defaults + Per-file Override).
 *
 * Pure functions over the shared `BatchSettingsModel`. Implements the product
 * decision D04:
 *  - each file inherits global settings unless overridden;
 *  - changing a global setting updates ONLY the files that inherit it
 *    (files with an override for that key keep their override);
 *  - new files inherit the current global defaults;
 *  - reset-to-global is supported.
 *
 * All functions are immutable (return a new object) and side-effect free, so
 * they are easy to unit test.
 */

import type { BatchSettingsModel } from './types';

/** Create a fresh batch with `globals` initialised from the tool defaults. */
export function createBatchSettings(
  globals: Record<string, unknown> = {}
): BatchSettingsModel {
  return { globals: { ...globals }, perFile: {} };
}

/**
 * Effective settings for a file = globals merged with that file's overrides.
 * Files without an override for a key inherit the global value.
 *
 * When `keys` is provided, only those keys are returned (a view).
 */
export function effectiveFileSettings(
  settings: BatchSettingsModel,
  fileId: string,
  keys?: readonly string[]
): Record<string, unknown> {
  const overrides = settings.perFile[fileId] ?? {};

  if (keys && keys.length > 0) {
    const result: Record<string, unknown> = {};
    for (const key of keys) {
      result[key] = key in overrides ? overrides[key] : settings.globals[key];
    }
    return result;
  }

  return { ...settings.globals, ...overrides };
}

/**
 * File ids that currently INHERIT a given key (i.e. have no override for it).
 * Used to satisfy "changing a global setting updates only inheriting files".
 */
export function filesInheritingKey(
  settings: BatchSettingsModel,
  fileIds: readonly string[],
  key: string
): string[] {
  return fileIds.filter((id) => !(key in (settings.perFile[id] ?? {})));
}

/**
 * Apply a global change for the given keys.
 *
 * Immutably patches `globals`. Because overrides shadow globals in
 * `effectiveFileSettings`, a global change takes effect for files that inherit
 * the key and does NOT change files that override it. New files inherit the
 * updated globals automatically (they start with no overrides).
 */
export function setGlobals(
  settings: BatchSettingsModel,
  patch: Record<string, unknown>
): BatchSettingsModel {
  return {
    globals: { ...settings.globals, ...patch },
    perFile: settings.perFile,
  };
}

/**
 * Set (merge) a per-file override. The keys override globals for this file.
 */
export function setFileOverride(
  settings: BatchSettingsModel,
  fileId: string,
  patch: Record<string, unknown>
): BatchSettingsModel {
  const prior = settings.perFile[fileId] ?? {};
  return {
    globals: settings.globals,
    perFile: {
      ...settings.perFile,
      [fileId]: { ...prior, ...patch },
    },
  };
}

/**
 * Reset a file's overrides back to global.
 *
 * - When `keys` is omitted, ALL overrides for the file are removed.
 * - When `keys` is provided, only those keys are removed.
 * The resulting effective settings fall back to globals for the removed keys.
 */
export function resetFileOverride(
  settings: BatchSettingsModel,
  fileId: string,
  keys?: readonly string[]
): BatchSettingsModel {
  const prior = settings.perFile[fileId];
  if (!prior) {
    return settings;
  }

  const next: Record<string, unknown> = { ...prior };
  if (keys && keys.length > 0) {
    let changed = false;
    for (const key of keys) {
      if (key in next) {
        delete next[key];
        changed = true;
      }
    }
    if (!changed) {
      return settings;
    }
  }

  const remainingKeys = keys && keys.length > 0 ? Object.keys(next) : [];
  if (remainingKeys.length === 0) {
    const perFile = { ...settings.perFile };
    delete perFile[fileId];
    return { globals: settings.globals, perFile };
  }

  return {
    globals: settings.globals,
    perFile: { ...settings.perFile, [fileId]: next },
  };
}
