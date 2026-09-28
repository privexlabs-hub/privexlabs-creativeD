/**
 * The design-system barrel.
 *
 * `_adherence.oxlintrc.json` forbids importing component internals — every use
 * site imports from here, never from `components/*` directly.
 */
export * from "./components/core";
export * from "./components/forms";
export * from "./components/data";
export * from "./components/navigation";
export * from "./components/privex";
