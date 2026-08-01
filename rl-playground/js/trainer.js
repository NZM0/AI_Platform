class Trainer {

    constructor(env, observation) {

        this.env = env;
        this.observation = observation;
        this.model = null;

        this.running = false;
        this.speed = 1;

        this.learning = false;
        this.training = false;

    }

    start() {

        this.running = true;

        events.emit(
            "status",
            "🟢 Running"
        );

    }

    pause() {

        this.running = false;

        events.emit(
            "status",
            "🟡 Paused"
        );

    }

    reset(options = {}) {

        const {
            clearPlots = true,
            incrementEpisode = true
        } = options;

        this.env.reset(incrementEpisode);
        this.model?.reset?.();

        if (clearPlots) {
            events.emit("plot_reset");
        }

        events.emit("step", {
            episode: this.env.episode,
            step: this.env.stepCount,
            reward: this.env.totalReward
        });

    }

    update() {

        if (
            !this.running ||
            !this.model ||
            this.training
        ) {
            return;
        }

        for (
            let i = 0;
            i < this.speed;
            i++
        ) {

            const state =
                this.observation.getVector();

            const action =
                this.model.act(
                    state,
                    this.learning
                );

            const result =
                this.env.step(action);

            const nextState =
                this.observation.getVector();

            if (
                this.learning &&
                this.model.remember
            ) {

                this.model.remember(
                    state,
                    action,
                    result.reward,
                    nextState,
                    result.done
                );

            }

            events.emit("step", {
                episode: this.env.episode,
                step: this.env.stepCount,
                reward: this.env.totalReward
            });

            if (result.done) {

                events.emit(
                    "episode_end",
                    {
                        episode: this.env.episode,
                        reward: this.env.totalReward,
                        length: this.env.stepCount,
                        info: result.info
                    }
                );

                if (
                    this.learning &&
                    this.model.trainEpisode
                ) {

                    this.trainCurrentEpisode();

                } else {

                    this.env.reset();
                    this.model.reset?.();

                }

                break;

            }

        }

    }

    async trainCurrentEpisode() {

        if (this.training) {
            return;
        }

        this.training = true;

        events.emit(
            "status",
            "Training"
        );

        try {

            const result =
                await this.model.trainEpisode();

            if (result) {

                events.emit(
                    "training_result",
                    result
                );

                console.log(
                    `Trajectory Length: ` +
                    `${result.trajectoryLength}`
                );

                console.log(
                    `Actor Loss: ` +
                    `${result.actorLoss.toFixed(4)}, ` +
                    `Critic Loss: ` +
                    `${result.criticLoss.toFixed(4)}`
                );

            }

        } catch (error) {

            console.error(
                "Training failed:",
                error
            );

            events.emit(
                "status",
                "Training Error"
            );

        } finally {

            this.env.reset();
            this.model.reset?.();

            this.training = false;

            events.emit("step", {
                episode: this.env.episode,
                step: this.env.stepCount,
                reward: this.env.totalReward
            });

            events.emit(
                "status",
                this.running
                    ? "🟢 Running"
                    : "🟡 Paused"
            );

        }

    }

    async setModel(model) {

        this.pause();

        this.model = model;

        if (
            this.model.initialize &&
            !this.model.initialized
        ) {
            await this.model.initialize();
        }

        this.model.reset?.();

        events.emit(
            "model_change",
            {
                name: this.model.name
            }
        );

    }

    setLearning(enabled) {

        this.learning = enabled;
        this.model?.reset?.();

        events.emit(
            "mode_change",
            enabled
                ? "learn"
                : "run"
        );

    }

    setSpeed(speed) {

        const parsedSpeed =
            Number(speed);

        if (
            !Number.isFinite(parsedSpeed) ||
            parsedSpeed < 1
        ) {
            return;
        }

        this.speed =
            Math.floor(parsedSpeed);

    }

    dispose() {

        this.pause();
        this.model?.dispose?.();
        this.model = null;

    }

}
