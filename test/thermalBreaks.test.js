import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { findThermalBreaks } from "../dist/index.js";

const INPUT_DATA = [
  { x1: -1, x2: 136.13, y: 8.93, type: "rail" },
  { x1: 136.13, x2: 273.25, y: 8.93, type: "rail" },
  { x1: 339.25, x2: 507.25, y: 8.93, type: "rail" },
  { x1: 507.25, x2: 581.8, y: 8.93, type: "rail" },
  { x1: 581.8, x2: 749.8, y: 8.93, type: "rail" },
  { x1: 815.8, x2: 918.85, y: 8.93, type: "rail" },
  { x1: 918.85, x2: 1021.9, y: 8.93, type: "rail" },
  { x1: -1, x2: 167, y: 54.08, type: "rail" },
  { x1: 167, x2: 335, y: 54.08, type: "rail" },
  { x1: 335, x2: 503, y: 54.08, type: "rail" },
  { x1: 503, x2: 671, y: 54.08, type: "rail" },
  { x1: 671, x2: 839, y: 54.08, type: "rail" },
  { x1: 839, x2: 854.9, y: 54.08, type: "rail" },
  { x1: 854.9, x2: 1022.9, y: 54.08, type: "rail" },
  { x1: -1, x2: 167, y: 80.87, type: "rail" },
  { x1: 167, x2: 335, y: 80.87, type: "rail" },
  { x1: 335, x2: 503, y: 80.87, type: "rail" },
  { x1: 503, x2: 671, y: 80.87, type: "rail" },
  { x1: 671, x2: 839, y: 80.87, type: "rail" },
  { x1: 839, x2: 854.9, y: 80.87, type: "rail" },
  { x1: 854.9, x2: 1022.9, y: 80.87, type: "rail" },
  { x: 136.13, y: 8.93, type: "other" },
  { x: 507.25, y: 8.93, type: "other" },
  { x: 581.8, y: 8.93, type: "other" },
  { x: 918.85, y: 8.93, type: "other" },
  { x: 167, y: 54.08, type: "other" },
  { x: 335, y: 54.08, type: "other" },
  { x: 503, y: 54.08, type: "other" },
  { x: 671, y: 54.08, type: "other" },
  { x: 839, y: 54.08, type: "other" },
  { x: 854.9, y: 54.08, type: "other" },
  { x: 167, y: 80.87, type: "other" },
  { x: 335, y: 80.87, type: "other" },
  { x: 503, y: 80.87, type: "other" },
  { x: 671, y: 80.87, type: "other" },
  { x: 839, y: 80.87, type: "other" },
  { x: 854.9, y: 80.87, type: "other" },
];

describe("findThermalBreaks", () => {
  it("returns thermal break coordinates for the provided task data", () => {
    assert.deepEqual(findThermalBreaks(INPUT_DATA), [
      { x: 335, y: 54.08 },
      { x: 671, y: 54.08 },
      { x: 335, y: 80.87 },
      { x: 671, y: 80.87 },
    ]);
  });
});
