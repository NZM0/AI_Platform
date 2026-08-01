const modelInstances = {
    random: null,
    "actor-critic": null
};

function setupUI() {

    const runTab =
        document.getElementById("run-tab");

    const learnTab =
        document.getElementById("learn-tab");

    const runPanel =
        document.getElementById("run-panel");

    const learnPanel =
        document.getElementById("learn-panel");

    const runModelSelect =
        document.getElementById("run-model-select");

    const learnModelSelect =
        document.getElementById("learn-model-select");

    const startButton =
        document.getElementById("start-button");

    const pauseButton =
        document.getElementById("pause-button");

    const resetButton =
        document.getElementById("reset-button");

    const trainButton =
        document.getElementById("train-button");

    const stopTrainingButton =
        document.getElementById("stop-training-button");

    const saveModelButton =
        document.getElementById("save-model-button");

    const loadModelButton =
        document.getElementById("load-model-button");

    const episodeElement =
        document.getElementById("episode-value");

    const rewardElement =
        document.getElementById("reward-value");

    const stepElement =
        document.getElementById("step-value");

    const learnEpisodeElement =
        document.getElementById("learn-episode-value");

    const learnRewardElement =
        document.getElementById("learn-reward-value");

    const learnStepElement =
        document.getElementById("learn-step-value");

    function updateStats(data) {

        const episode =
            data.episode ?? 0;

        const step =
            data.step ?? data.length ?? 0;

        const reward =
            Number(data.reward ?? 0);

        episodeElement.textContent =
            episode;

        stepElement.textContent =
            step;

        rewardElement.textContent =
            reward.toFixed(2);

        learnEpisodeElement.textContent =
            episode;

        learnStepElement.textContent =
            step;

        learnRewardElement.textContent =
            reward.toFixed(2);

    }

    runTab.onclick = async () => {

        runTab.classList.add("active");
        learnTab.classList.remove("active");

        runPanel.classList.remove("hidden");
        learnPanel.classList.add("hidden");

        trainer.pause();
        trainer.setLearning(false);

        await switchModel(
            runModelSelect.value
        );

        events.emit("status", "Ready");
    };

    learnTab.onclick = async () => {

        learnTab.classList.add("active");
        runTab.classList.remove("active");

        learnPanel.classList.remove("hidden");
        runPanel.classList.add("hidden");

        trainer.pause();
        trainer.setLearning(true);

        await switchModel(
            learnModelSelect.value
        );

        events.emit("status", "Ready");
    };

    runModelSelect.onchange = async () => {

        trainer.pause();

        await switchModel(
            runModelSelect.value
        );

        events.emit("status", "Ready");
    };

    learnModelSelect.onchange = async () => {

        trainer.pause();

        await switchModel(
            learnModelSelect.value
        );

        events.emit("status", "Ready");
    };

    startButton.onclick = () => {

        trainer.setLearning(false);
        trainer.start();
    };

    pauseButton.onclick = () => {

        trainer.pause();
    };

    resetButton.onclick = () => {

        trainer.reset({
            clearPlots: true,
            incrementEpisode: true
        });
    };

    trainButton.onclick = () => {

        trainer.setLearning(true);
        trainer.start();
    };

    stopTrainingButton.onclick = () => {

        trainer.pause();
    };

    saveModelButton.onclick = async () => {

        if (!trainer.model?.save) {
            console.warn(
                "This model cannot be saved."
            );

            return;
        }

        events.emit("status", "Saving");

        try {

            await trainer.model.save();
            events.emit("status", "Saved");

        } catch (error) {

            console.error(
                "Model save failed:",
                error
            );

            events.emit("status", "Save Error");
        }
    };

    loadModelButton.onclick = async () => {

        if (!trainer.model?.load) {
            console.warn(
                "This model cannot be loaded."
            );

            return;
        }

        trainer.pause();
        events.emit("status", "Loading");

        try {

            await trainer.model.load();
            events.emit("status", "Loaded");

        } catch (error) {

            console.error(
                "Model load failed:",
                error
            );

            events.emit("status", "Load Error");
        }
    };

    events.on("status", status => {

        const statusElement =
            document.getElementById("status");

        statusElement.textContent = status;
    });

    events.on("step", updateStats);
    events.on("episode_end", updateStats);
}

async function switchModel(modelName) {

    events.emit("status", "Loading Model");

    let model =
        modelInstances[modelName];

    if (!model) {

        switch (modelName) {

            case "actor-critic":

                model =
                    new ActorCriticModel({
                        gamma: 0.99,
                        actorLearningRate: 0.0005,
                        criticLearningRate: 0.001,
                        entropyBeta: 0.01
                    });

                break;

            case "random":
            default:

                model =
                    new RandomModel();

                break;
        }

        modelInstances[modelName] =
            model;
    }

    await trainer.setModel(model);

    trainer.reset({
        clearPlots: false,
        incrementEpisode: false
    });

    console.log(
        `Model switched: ${model.name}`
    );
}
