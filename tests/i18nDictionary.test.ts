import { describe, expect, it } from "vitest";
import { ru } from "src/i18n/ru";

function placeholders(text: string): string[] {
    return [...text.matchAll(/\{\{(\w+)\}\}/g)]
        .map((match) => match[1]!)
        .sort();
}

describe("Russian translation dictionary", () => {
    it("contains no empty translations", () => {
        const empty = Object.entries(ru).flatMap(([key, translation]) => {
            const variants =
                typeof translation === "string"
                    ? [translation]
                    : Object.values(translation);
            return variants.some((variant) => variant.trim() === "")
                ? [key]
                : [];
        });
        expect(empty).toEqual([]);
    });

    it("preserves placeholders in every translation variant", () => {
        const mismatches = Object.entries(ru).flatMap(([key, translation]) => {
            const expected = placeholders(key).join(",");
            const variants =
                typeof translation === "string"
                    ? [translation]
                    : Object.values(translation);
            return variants.flatMap((variant) => {
                const actual = placeholders(variant).join(",");
                return actual === expected
                    ? []
                    : [`${key}: expected [${expected}], got [${actual}]`];
            });
        });
        expect(mismatches).toEqual([]);
    });
});
