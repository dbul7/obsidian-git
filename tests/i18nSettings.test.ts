import { getLanguage } from "obsidian";
import type { SettingDefinitionItem } from "obsidian";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { localizeSettingDefinitions } from "src/i18n/settings";

vi.mock("obsidian", async (importOriginal) => {
    const actual = await importOriginal<typeof import("obsidian")>();
    return { ...actual, getLanguage: vi.fn() };
});

function definitions(): SettingDefinitionItem[] {
    return [
        {
            type: "page",
            name: "Sync",
            desc: "Pull, merge, and commit-and-sync behavior.",
            items: [
                {
                    type: "group",
                    heading: "Pull",
                    items: [
                        {
                            name: "Merge strategy",
                            desc: "How to integrate remote commits.",
                            control: {
                                type: "dropdown",
                                key: "syncMethod",
                                options: {
                                    merge: "Merge",
                                    rebase: "Rebase",
                                },
                            },
                        },
                    ],
                },
            ],
        },
    ];
}

describe("settings localization", () => {
    beforeEach(() => {
        vi.mocked(getLanguage).mockReturnValue("en");
    });

    it("keeps English source definitions and control values", () => {
        const source = definitions();
        expect(localizeSettingDefinitions(source)).toEqual(source);
    });

    it("localizes nested pages, groups, descriptions, and dropdown options", () => {
        vi.mocked(getLanguage).mockReturnValue("ru");
        expect(localizeSettingDefinitions(definitions())).toMatchObject([
            {
                type: "page",
                name: "Синхронизация",
                desc: "Поведение получения, слияния, коммита и синхронизации.",
                items: [
                    {
                        type: "group",
                        heading: "Получить изменения",
                        items: [
                            {
                                name: "Стратегия слияния",
                                desc: "Способ интеграции удалённых коммитов.",
                                control: {
                                    type: "dropdown",
                                    key: "syncMethod",
                                    options: {
                                        merge: "Слияние",
                                        rebase: "Rebase",
                                    },
                                },
                            },
                        ],
                    },
                ],
            },
        ]);
    });

    it("does not mutate the source definitions", () => {
        vi.mocked(getLanguage).mockReturnValue("ru");
        const source = definitions();
        localizeSettingDefinitions(source);
        expect(source).toMatchObject([{ name: "Sync" }]);
    });
});
