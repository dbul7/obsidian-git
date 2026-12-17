import { getLanguage } from "obsidian";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GitActions } from "src/gitActions";
import { t } from "src/i18n/i18n";
import type ObsidianGit from "src/main";
import type { CommitResult, PullResult, PushResult } from "src/types";

vi.mock("obsidian", async (importOriginal) => {
    const actual = await importOriginal<typeof import("obsidian")>();
    return { ...actual, getLanguage: vi.fn(() => "en") };
});

function createReporter() {
    const displayMessage = vi.fn<(message: string) => void>();
    const plugin = {
        displayMessage: (message: string) => displayMessage(t(message)),
    } as unknown as ObsidianGit;
    const actions = new GitActions(plugin) as unknown as {
        reportCommitResult(result: CommitResult): void;
        reportPushResult(result: PushResult): void;
        reportPullResult(result: PullResult): void;
        reportDeleteRepositoryResult(result: {
            status: "deleted" | "not-found" | "cancelled";
        }): void;
    };
    return { actions, displayMessage };
}

describe("localized Git operation results", () => {
    beforeEach(() => {
        vi.mocked(getLanguage).mockReturnValue("en");
    });

    it.each([0, 1, 2])(
        "preserves English file grammar for %i files",
        (count) => {
            const { actions, displayMessage } = createReporter();
            const files = count === 1 ? "file" : "files";
            actions.reportCommitResult({ status: "committed", files: count });
            expect(displayMessage).toHaveBeenLastCalledWith(
                `Committed ${count} ${files}`
            );
            actions.reportPushResult({ status: "pushed", files: count });
            expect(displayMessage).toHaveBeenLastCalledWith(
                `Pushed ${count} ${files} to remote`
            );
        }
    );

    it.each([
        [
            1,
            "Создан коммит для 1 файла",
            "Отправлен 1 файл в удалённый репозиторий",
        ],
        [
            2,
            "Создан коммит для 2 файлов",
            "Отправлено 2 файла в удалённый репозиторий",
        ],
        [
            5,
            "Создан коммит для 5 файлов",
            "Отправлено 5 файлов в удалённый репозиторий",
        ],
    ])("localizes Russian counts for %i files", (count, committed, pushed) => {
        vi.mocked(getLanguage).mockReturnValue("ru");
        const { actions, displayMessage } = createReporter();
        actions.reportCommitResult({ status: "committed", files: count });
        expect(displayMessage).toHaveBeenLastCalledWith(committed);
        actions.reportPushResult({ status: "pushed", files: count });
        expect(displayMessage).toHaveBeenLastCalledWith(pushed);
    });

    it.each(["en", "ru"])(
        "retains inside/outside counts in %s pull results",
        (locale) => {
            vi.mocked(getLanguage).mockReturnValue(locale);
            const { actions, displayMessage } = createReporter();
            actions.reportPullResult({
                status: "updated",
                files: [
                    {
                        path: "note.md",
                        vaultPath: "note.md",
                        index: " ",
                        workingDir: "M",
                    },
                ],
                outsideVault: 2,
            });
            expect(displayMessage).toHaveBeenLastCalledWith(
                locale === "en"
                    ? "Pulled 3 files from remote (1 in the vault, 2 outside)"
                    : "Получено 3 файла из удалённого репозитория (в хранилище: 1, вне хранилища: 2)"
            );
        }
    );

    it("localizes repository deletion messages and confirmation labels", () => {
        vi.mocked(getLanguage).mockReturnValue("ru-RU");
        const { actions, displayMessage } = createReporter();
        actions.reportDeleteRepositoryResult({ status: "deleted" });
        expect(displayMessage).toHaveBeenLastCalledWith(
            "Репозиторий удалён. Перезагрузка плагина..."
        );
        actions.reportDeleteRepositoryResult({ status: "not-found" });
        expect(displayMessage).toHaveBeenLastCalledWith(
            "Репозиторий не найден"
        );
        expect(t("YES")).toBe("ДА");
        expect(t("NO")).toBe("НЕТ");
        expect(t("Vault Root")).toBe("Корень хранилища");
        expect(t("Abort clone")).toBe("Отменить клонирование");
    });
});
