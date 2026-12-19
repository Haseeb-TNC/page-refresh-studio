import { describe, expect, it } from "vitest";
import { validAccountantInvite } from "@/lib/accountant-validation";

describe("accountant invitation", () => {
  it("requires the accountant's name", () => {
    expect(validAccountantInvite({ name: "  ", email: "sara@example.com" })).toBe(false);
    expect(validAccountantInvite({ name: "Sara", email: "sara@example.com" })).toBe(true);
  });
  it("requires a valid accountant email", () => {
    expect(validAccountantInvite({ name: "Sara", email: "" })).toBe(false);
    expect(validAccountantInvite({ name: "Sara", email: "sara@example" })).toBe(false);
  });
});
