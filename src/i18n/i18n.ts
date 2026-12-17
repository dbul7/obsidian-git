import { getLanguage } from "obsidian";
import { ru } from "./ru";

export type TranslationValues = Record<string, string | number>;

export type PluralTranslation = {
    one: string;
    few: string;
    many: string;
    other: string;
};

export type Translation = string | PluralTranslation;

function interpolate(text: string, values: TranslationValues): string {
    return text.replace(/\{\{(\w+)\}\}/g, (placeholder, key: string) => {
        return Object.prototype.hasOwnProperty.call(values, key)
            ? String(values[key])
            : placeholder;
    });
}

function isRussian(): boolean {
    return getLanguage().trim().toLowerCase().split(/[-_]/)[0] === "ru";
}

export function t(text: string, values: TranslationValues = {}): string {
    const translation = isRussian() ? ru[text] : undefined;
    const template = typeof translation === "string" ? translation : text;
    return interpolate(template, values);
}

export function tp(
    singular: string,
    plural: string,
    count: number,
    values: TranslationValues = {}
): string {
    const translation = isRussian() ? ru[singular] : undefined;
    let template: string;
    if (translation !== undefined && typeof translation !== "string") {
        const category = new Intl.PluralRules("ru").select(Math.abs(count));
        template =
            category === "one"
                ? translation.one
                : category === "few"
                  ? translation.few
                  : category === "many"
                    ? translation.many
                    : translation.other;
    } else {
        template = count === 1 ? singular : plural;
    }
    return interpolate(template, { ...values, count });
}
