import type { SettingDefinitionItem, SettingGroupItem } from "obsidian";
import { t } from "./i18n";

function localizeBase<T extends { name: string; desc?: unknown }>(item: T): T {
    return {
        ...item,
        name: t(item.name),
        desc: typeof item.desc === "string" ? t(item.desc) : item.desc,
    };
}

function isPage(
    item: SettingGroupItem
): item is Extract<SettingGroupItem, { type: "page" }> {
    return "type" in item && item.type === "page";
}

function isGroup(
    item: SettingDefinitionItem
): item is Extract<SettingDefinitionItem, { type: "group" | "list" }> {
    return "type" in item && (item.type === "group" || item.type === "list");
}

function localizeItem(item: SettingGroupItem): SettingGroupItem {
    if (isPage(item)) {
        return {
            ...localizeBase(item),
            items: item.items?.map(localizeDefinition),
        };
    }
    if (item.control?.type === "dropdown") {
        return localizeBase({
            ...item,
            control: {
                ...item.control,
                options: Object.fromEntries(
                    Object.entries(item.control.options).map(([key, value]) => [
                        key,
                        t(value),
                    ])
                ),
            },
        }) as SettingGroupItem;
    }
    return localizeBase(item);
}

function localizeDefinition(
    item: SettingDefinitionItem
): SettingDefinitionItem {
    if (isGroup(item)) {
        return {
            ...item,
            heading: item.heading ? t(item.heading) : item.heading,
            items: item.items?.map(localizeItem),
        };
    }
    return localizeItem(item);
}

export function localizeSettingDefinitions(
    items: SettingDefinitionItem[]
): SettingDefinitionItem[] {
    return items.map(localizeDefinition);
}
