import type { App } from "obsidian";
import { Modal } from "obsidian";
import { t, tp } from "src/i18n/i18n";

export type DiscardResult = false | "delete" | "discard";

export class DiscardModal extends Modal {
    path: string;
    deleteCount: number;
    discardCount: number;
    constructor({
        app,
        path,
        filesToDeleteCount,
        filesToDiscardCount,
    }: {
        app: App;
        path: string;
        filesToDeleteCount: number;
        filesToDiscardCount: number;
    }) {
        super(app);
        this.path = path;
        this.deleteCount = filesToDeleteCount;
        this.discardCount = filesToDiscardCount;
    }
    resolve: ((value: DiscardResult) => void) | null = null;

    /**
     * @returns the result of the modal, whcih can be:
     *   - `false` if the user canceled the modal
     *   - `"delete"` if the user chose to delete all files. In case there are also tracked files, they will be discarded as well.
     *   - `"discard"` if the user chose to discard all tracked files. Untracked files will not be deleted.
     */
    openAndGetResult(): Promise<DiscardResult> {
        this.open();
        return new Promise<DiscardResult>((resolve) => {
            this.resolve = resolve;
        });
    }

    onOpen() {
        const sum = this.deleteCount + this.discardCount;
        const { contentEl, titleEl } = this;
        let titlePart = "";
        if (this.path != "") {
            if (sum > 1) {
                titlePart = tp(
                    'file in "{{path}}"',
                    'files in "{{path}}"',
                    sum,
                    { path: this.path }
                );
            } else {
                titlePart = `"${this.path}"`;
            }
        }
        titleEl.setText(
            `${this.discardCount == 0 ? t("Delete") : t("Discard")} ${titlePart}`
        );
        if (this.deleteCount > 0) {
            contentEl
                .createEl("p")
                .setText(
                    tp(
                        "Are you sure you want to DELETE the {{count}} untracked file? They are deleted according to your Obsidian trash settting.",
                        "Are you sure you want to DELETE the {{count}} untracked files? They are deleted according to your Obsidian trash settting.",
                        this.deleteCount
                    )
                );
        }
        if (this.discardCount > 0) {
            contentEl
                .createEl("p")
                .setText(
                    tp(
                        "Are you sure you want to discard ALL changes in {{count}} tracked file?",
                        "Are you sure you want to discard ALL changes in {{count}} tracked files?",
                        this.discardCount
                    )
                );
        }
        const div = contentEl.createDiv({ cls: "modal-button-container" });

        if (this.deleteCount > 0) {
            const discardAndDelete = div.createEl("button", {
                cls: "mod-warning",
                text:
                    this.discardCount > 0
                        ? tp(
                              "Discard all {{count}} file",
                              "Discard all {{count}} files",
                              sum
                          )
                        : tp(
                              "Delete all {{count}} file",
                              "Delete all {{count}} files",
                              sum
                          ),
            });
            discardAndDelete.addEventListener("click", () => {
                this.select("delete");
            });
            discardAndDelete.addEventListener("keypress", () => {
                this.select("delete");
            });
        }

        if (this.discardCount > 0) {
            const discard = div.createEl("button", {
                cls: "mod-warning",
                text: tp(
                    "Discard all {{count}} tracked file",
                    "Discard all {{count}} tracked files",
                    this.discardCount
                ),
            });
            discard.addEventListener("click", () => {
                this.select("discard");
            });
            discard.addEventListener("keypress", () => {
                this.select("discard");
            });
        }

        const close = div.createEl("button", {
            text: t("Cancel"),
        });
        close.addEventListener("click", () => {
            this.select(false);
        });
        close.addEventListener("keypress", () => {
            this.select(false);
        });
    }

    onClose() {
        const resolve = this.resolve;
        this.resolve = null;
        this.contentEl.empty();
        resolve?.(false);
    }

    private select(result: DiscardResult): void {
        const resolve = this.resolve;
        this.resolve = null;
        this.close();
        resolve?.(result);
    }
}
