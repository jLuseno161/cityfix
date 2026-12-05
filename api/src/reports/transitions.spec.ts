import { describe, it, expect } from "vitest";
import { canTransition } from "./transitions.js";

describe("canTransition", () => {
  it("allows REPORTED to IN_PROGRESS", () => {
    expect(canTransition("REPORTED", "IN_PROGRESS")).toBe(true);
  });

  it("allows IN_PROGRESS to RESOLVED", () => {
    expect(canTransition("IN_PROGRESS", "RESOLVED")).toBe(true);
  });

  it("allows rejecting a report before it is resolved", () => {
    expect(canTransition("REPORTED", "REJECTED")).toBe(true);
    expect(canTransition("IN_PROGRESS", "REJECTED")).toBe(true);
  });

  it("does not allow skipping straight from REPORTED to RESOLVED", () => {
    expect(canTransition("REPORTED", "RESOLVED")).toBe(false);
  });

  it("treats RESOLVED and REJECTED as final", () => {
    expect(canTransition("RESOLVED", "REPORTED")).toBe(false);
    expect(canTransition("REJECTED", "IN_PROGRESS")).toBe(false);
  });
});