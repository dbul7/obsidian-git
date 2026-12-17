import { getLanguage } from "obsidian";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { t, tp } from "src/i18n/i18n";

vi.mock("obsidian", async (importOriginal) => {
    const actual = await importOriginal<typeof import("obsidian")>();
    return { ...actual, getLanguage: vi.fn() };
});

describe("i18n", () => {
    beforeEach(() => {
        vi.mocked(getLanguage).mockReturnValue("en");
    });

    it("falls back to the source English text", () => {
        expect(t("Commit staged")).toBe("Commit staged");
    });

    it.each(["ru", "ru-RU", "ru_RU", " RU-ru "])(
        "normalizes Russian locale %s",
        (locale) => {
            vi.mocked(getLanguage).mockReturnValue(locale);
            expect(t("Save")).toBe("Сохранить");
        }
    );

    it.each(["en", "en-US", "de", "", "unknown"])(
        "uses English for locale %s",
        (locale) => {
            vi.mocked(getLanguage).mockReturnValue(locale);
            expect(t("Save")).toBe("Save");
        }
    );

    it("interpolates values without translating unrelated placeholders", () => {
        vi.mocked(getLanguage).mockReturnValue("ru");
        expect(t("Global: {{value}}", { value: "Test" })).toBe(
            "Глобально: Test"
        );
        expect(t("Placeholders: {{date}}")).toBe("Placeholders: {{date}}");
    });

    it("selects Russian plural forms", () => {
        vi.mocked(getLanguage).mockReturnValue("ru-RU");
        const translate = (count: number) =>
            tp(
                "Commit {{count}} staged file{{suffix}}",
                "Commit {{count}} staged files{{suffix}}",
                count,
                { suffix: "" }
            );
        expect(translate(1)).toBe(
            "Создать коммит для 1 проиндексированного файла"
        );
        expect(translate(3)).toBe(
            "Создать коммит для 3 проиндексированных файлов"
        );
        expect(translate(5)).toBe(
            "Создать коммит для 5 проиндексированных файлов"
        );
        expect(translate(1.5)).toBe(
            "Создать коммит для 1.5 проиндексированных файлов"
        );
    });

    it("uses English singular and plural forms outside Russian", () => {
        const translate = (count: number) =>
            tp(
                "Commit {{count}} staged file{{suffix}}",
                "Commit {{count}} staged files{{suffix}}",
                count,
                { suffix: "" }
            );
        expect(translate(1)).toBe("Commit 1 staged file");
        expect(translate(2)).toBe("Commit 2 staged files");
    });
});
