import { dailyRosterRevision, dailyStateVersion } from "./bugguesser-config.js";

const modeButtons = document.querySelectorAll("[data-game-mode]");
const dailyDate = new Date().toISOString().slice(0, 10);

function updateCompletedModes() {
    const localCompletedProgress = new Map();
    const localInProgressModes = new Set();

    for (const button of modeButtons) {
        const mode = button.dataset.gameMode;
        try {
            const savedState = localStorage.getItem(
                `bugguesser-daily-${mode}-r${dailyRosterRevision}-${dailyDate}`
            );
            if (savedState === null) continue;

            const state = JSON.parse(savedState);
            if (state?.version === dailyStateVersion
                && state.date === dailyDate) {
                if (state.finished === true) {
                    localCompletedProgress.set(mode, state);
                } else if (state.finished === false
                    && Number.isFinite(state.current?.startedAt)) {
                    localInProgressModes.add(mode);
                }
            }
        } catch (error) {
            console.error(`Could not read the saved ${mode} daily challenge.`, error);
        }
    }

    for (const button of modeButtons) {
        const mode = button.dataset.gameMode;
        const modeName = button.querySelector("span").textContent;
        const completionInfo = button.querySelector(".mode-completion-info");
        const optionRow = button.closest(".game-mode-option");
        const isCompleted = localCompletedProgress.has(mode);
        const isInProgress = !isCompleted && localInProgressModes.has(mode);

        optionRow.classList.toggle("is-completed", isCompleted);
        optionRow.classList.toggle("is-in-progress", isInProgress);
        completionInfo.textContent = isCompleted
            ? "Daily challenge completed"
            : isInProgress
                ? "Daily challenge in progress"
                : "Daily challenge not yet started";
        button.setAttribute(
            "aria-label",
            isCompleted
                ? `${modeName}, daily challenge completed`
                : isInProgress
                    ? `${modeName}, daily challenge in progress`
                    : modeName
        );
    }
}

updateCompletedModes();
window.addEventListener("pageshow", updateCompletedModes);
