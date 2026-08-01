

class ActorCriticModel extends BaseModel {

    constructor(options = {}) {

        super();

        this.name =
            "Actor-Critic";

        /*
         * Observation.getVector() の要素数
         */
        this.stateSize =
            options.stateSize ?? 10;

        /*
         * 上下左右の4行動
         */
        this.actionSize =
            options.actionSize ?? 4;

        this.gamma =
            options.gamma ?? 0.99;

        this.actorLearningRate =
            options.actorLearningRate ??
            0.0005;

        this.criticLearningRate =
            options.criticLearningRate ??
            0.001;

        /*
         * 探索を維持するための
         * Entropy Bonus係数
         */
        this.entropyBeta =
            options.entropyBeta ??
            0.01;

        this.actor = null;
        this.critic = null;

        this.actorOptimizer = null;
        this.criticOptimizer = null;

        /*
         * 1エピソード分の行動履歴
         */
        this.trajectory = [];

        this.initialized = false;
        this.training = false;

    }


    async initialize() {

        if (this.initialized) {
            return;
        }

        this.actor =
            this.createActor();

        this.critic =
            this.createCritic();

        this.createOptimizers();

        this.initialized = true;

        console.log(
            "Actor-Critic initialized."
        );

        this.actor.summary();
        this.critic.summary();

    }


    createOptimizers() {

        this.actorOptimizer =
            tf.train.adam(
                this.actorLearningRate
            );

        this.criticOptimizer =
            tf.train.adam(
                this.criticLearningRate
            );

    }


    createActor() {

        const model =
            tf.sequential();

        model.add(
            tf.layers.dense({
                inputShape: [
                    this.stateSize
                ],
                units: 64,
                activation: "relu",
                kernelInitializer:
                    "glorotUniform"
            })
        );

        model.add(
            tf.layers.dense({
                units: 64,
                activation: "relu"
            })
        );

        /*
         * 各行動の選択確率
         */
        model.add(
            tf.layers.dense({
                units:
                    this.actionSize,
                activation:
                    "softmax"
            })
        );

        return model;

    }


    createCritic() {

        const model =
            tf.sequential();

        model.add(
            tf.layers.dense({
                inputShape: [
                    this.stateSize
                ],
                units: 64,
                activation: "relu",
                kernelInitializer:
                    "glorotUniform"
            })
        );

        model.add(
            tf.layers.dense({
                units: 64,
                activation: "relu"
            })
        );

        /*
         * 状態価値 V(s)
         */
        model.add(
            tf.layers.dense({
                units: 1
            })
        );

        return model;

    }


    reset() {

        this.clearTrajectory();

    }


    clearTrajectory() {

        this.trajectory = [];

    }


    act(
        state,
        training = true
    ) {

        /*
         * 初期化前はランダム行動
         */
        if (
            !this.initialized ||
            !this.actor
        ) {

            return Math.floor(
                Math.random() *
                this.actionSize
            );

        }

        /*
         * Observationですでに
         * ベクトル化されている
         */
        const probabilities =
            tf.tidy(() => {

                const stateTensor =
                    tf.tensor2d(
                        [state],
                        [
                            1,
                            this.stateSize
                        ]
                    );

                const prediction =
                    this.actor.predict(
                        stateTensor
                    );

                return Array.from(
                    prediction.dataSync()
                );

            });

        /*
         * Runモードでは最大確率の行動
         */
        if (!training) {

            return this.argmax(
                probabilities
            );

        }

        /*
         * Learnモードでは
         * 確率分布からサンプリング
         */
        return this.sampleAction(
            probabilities
        );

    }


    argmax(values) {

        let bestIndex = 0;
        let bestValue = values[0];

        for (
            let i = 1;
            i < values.length;
            i++
        ) {

            if (
                values[i] >
                bestValue
            ) {

                bestValue =
                    values[i];

                bestIndex = i;

            }

        }

        return bestIndex;

    }


    sampleAction(
        probabilities
    ) {

        const randomValue =
            Math.random();

        let cumulativeProbability = 0;

        for (
            let action = 0;
            action <
                probabilities.length;
            action++
        ) {

            cumulativeProbability +=
                probabilities[action];

            if (
                randomValue <=
                cumulativeProbability
            ) {

                return action;

            }

        }

        /*
         * 浮動小数点誤差で
         * 合計が1未満になった場合
         */
        return (
            probabilities.length - 1
        );

    }


    remember(
        state,
        action,
        reward,
        nextState,
        done
    ) {

        this.trajectory.push({

            state:
                [...state],

            action,

            reward,

            nextState:
                [...nextState],

            done

        });

    }


    async trainEpisode() {

        if (
            !this.initialized ||
            this.training ||
            this.trajectory.length === 0
        ) {
            return null;
        }

        this.training = true;

        try {

            const trajectoryLength =
                this.trajectory.length;

            const states =
                this.trajectory.map(
                    transition =>
                        transition.state
                );

            const actions =
                this.trajectory.map(
                    transition =>
                        transition.action
                );

            const nextStates =
                this.trajectory.map(
                    transition =>
                        transition.nextState
                );

            const rewards =
                this.trajectory.map(
                    transition =>
                        transition.reward
                );

            const dones =
                this.trajectory.map(
                    transition =>
                        transition.done
                );

            /*
             * Critic更新前の V(state)
             *
             * ActorのAdvantage計算では
             * 更新前の価値を使う
             */
            const values =
                this.predictValues(
                    states
                );

            /*
             * Critic更新前の V(nextState)
             */
            const nextValues =
                this.predictValues(
                    nextStates
                );

            /*
             * 1-step TD target
             *
             * target =
             * reward
             * + gamma
             * × (1 - done)
             * × V(nextState)
             */
            const targets =
                rewards.map(
                    (reward, index) => {

                        const bootstrapValue =
                            dones[index]
                                ? 0
                                : nextValues[index];

                        return (
                            reward +
                            this.gamma *
                            bootstrapValue
                        );

                    }
                );

            /*
             * TD誤差をAdvantageとして使う
             *
             * advantage =
             * target - V(state)
             */
            const advantages =
                targets.map(
                    (target, index) =>
                        target -
                        values[index]
                );

            /*
             * Actorの学習を安定させるため
             * Advantageを標準化
             */
            const normalizedAdvantages =
                this.normalize(
                    advantages
                );

            /*
             * Critic更新前のLoss
             */
            const lossBefore =
                this.evaluateCriticLoss(
                    states,
                    targets
                );

            /*
             * Critic更新
             */
            const criticLoss =
                this.trainCritic(
                    states,
                    targets
                );

            /*
             * Critic更新後のLoss
             *
             * Actor更新前に計測して、
             * Criticだけの更新効果を見る
             */
            const lossAfter =
                this.evaluateCriticLoss(
                    states,
                    targets
                );

            /*
             * Actor更新
             */
            const actorLoss =
                this.trainActor(
                    states,
                    actions,
                    normalizedAdvantages
                );

            const meanAdvantage =
                advantages.reduce(
                    (sum, value) =>
                        sum + value,
                    0
                ) / advantages.length;

            const meanAbsoluteAdvantage =
                advantages.reduce(
                    (sum, value) =>
                        sum +
                        Math.abs(value),
                    0
                ) / advantages.length;

            console.log({
                lossBefore,
                trainingLoss:
                    criticLoss,
                lossAfter
            });

            console.log(
                "Trajectory length:",
                trajectoryLength
            );

            console.log(
                "Actor loss:",
                actorLoss
            );

            console.log(
                "Critic loss:",
                criticLoss
            );

            console.log(
                "TD target sample:",
                targets.slice(0, 5)
            );

            console.log(
                "Advantage sample:",
                advantages.slice(0, 5)
            );

            console.log({
                meanAdvantage,
                meanAbsoluteAdvantage
            });

            this.clearTrajectory();

            await tf.nextFrame();

            return {

                trajectoryLength,

                actorLoss,
                criticLoss,

                lossBefore,
                lossAfter,

                meanAdvantage,
                meanAbsoluteAdvantage

            };

        } catch (error) {

            /*
             * エラー時も次のエピソードに
             * 古いtrajectoryを残さない
             */
            this.clearTrajectory();

            throw error;

        } finally {

            this.training = false;

        }

    }


    evaluateCriticLoss(
        states,
        targets
    ) {

        return tf.tidy(() => {

            const stateTensor =
                tf.tensor2d(
                    states,
                    [
                        states.length,
                        this.stateSize
                    ]
                );

            const targetTensor =
                tf.tensor2d(
                    targets,
                    [
                        targets.length,
                        1
                    ]
                );

            const predictedValues =
                this.critic.predict(
                    stateTensor
                );

            const loss =
                tf.losses
                    .meanSquaredError(
                        targetTensor,
                        predictedValues
                    )
                    .mean();

            return loss.dataSync()[0];

        });

    }


    predictValues(states) {

        return tf.tidy(() => {

            const stateTensor =
                tf.tensor2d(
                    states,
                    [
                        states.length,
                        this.stateSize
                    ]
                );

            const predictions =
                this.critic.predict(
                    stateTensor
                );

            return Array.from(
                predictions.dataSync()
            );

        });

    }


    normalize(values) {

        if (values.length <= 1) {
            return [...values];
        }

        const mean =
            values.reduce(
                (sum, value) =>
                    sum + value,
                0
            ) / values.length;

        const variance =
            values.reduce(
                (sum, value) => {

                    const difference =
                        value - mean;

                    return (
                        sum +
                        difference *
                        difference
                    );

                },
                0
            ) / values.length;

        const standardDeviation =
            Math.sqrt(
                variance + 1e-8
            );

        return values.map(
            value =>
                (
                    value - mean
                ) / standardDeviation
        );

    }


    /*
     * Actorを更新する
     *
     * Policy Loss:
     *
     * L =
     * -mean(
     *     log π(a|s)
     *     × Advantage
     * )
     *
     * Entropy Bonus:
     *
     * 方策が早い段階で
     * 一つの行動に固定されるのを防ぐ
     */
    trainActor(
        states,
        actions,
        advantages
    ) {

        const stateTensor =
            tf.tensor2d(
                states,
                [
                    states.length,
                    this.stateSize
                ]
            );

        const actionTensor =
            tf.tensor1d(
                actions,
                "int32"
            );

        const advantageTensor =
            tf.tensor1d(
                advantages,
                "float32"
            );

        /*
         * Actorの変数だけを更新対象にする
         */
        const actorVariables =
            this.actor
                .trainableWeights
                .map(
                    weight =>
                        weight.val
                );

        const lossTensor =
            this.actorOptimizer.minimize(
                () => {

                    const probabilities =
                        this.actor.apply(
                            stateTensor,
                            {
                                training: true
                            }
                        );

                    /*
                     * log(0)を避ける
                     */
                    const safeProbabilities =
                        probabilities.clipByValue(
                            1e-8,
                            1
                        );

                    /*
                     * action = 2の場合
                     *
                     * [0, 0, 1, 0]
                     */
                    const actionMasks =
                        tf.oneHot(
                            actionTensor,
                            this.actionSize
                        );

                    /*
                     * 実際に選択した行動の確率
                     *
                     * π(a_t | s_t)
                     */
                    const selectedProbabilities =
                        safeProbabilities
                            .mul(actionMasks)
                            .sum(1);

                    const logProbabilities =
                        selectedProbabilities
                            .log();

                    /*
                     * Advantageが正なら
                     * その行動の確率を上げる
                     *
                     * Advantageが負なら
                     * その行動の確率を下げる
                     */
                    const policyLoss =
                        logProbabilities
                            .mul(
                                advantageTensor
                            )
                            .mean()
                            .neg();

                    /*
                     * H(π) =
                     * -Σ π(a|s) log π(a|s)
                     */
                    const entropy =
                        safeProbabilities
                            .mul(
                                safeProbabilities.log()
                            )
                            .sum(1)
                            .neg()
                            .mean();

                    /*
                     * 最小化するので、
                     * entropyは引く
                     *
                     * loss =
                     * policyLoss
                     * - beta × entropy
                     */
                    return policyLoss.sub(
                        entropy.mul(
                            this.entropyBeta
                        )
                    );

                },
                true,
                actorVariables
            );

        const loss =
            lossTensor
                ? lossTensor.dataSync()[0]
                : 0;

        lossTensor?.dispose();

        stateTensor.dispose();
        actionTensor.dispose();
        advantageTensor.dispose();

        return loss;

    }


    trainCritic(
        states,
        targets
    ) {

        const stateTensor =
            tf.tensor2d(
                states,
                [
                    states.length,
                    this.stateSize
                ]
            );

        const targetTensor =
            tf.tensor2d(
                targets,
                [
                    targets.length,
                    1
                ]
            );

        /*
         * Criticの変数だけを更新対象にする
         */
        const criticVariables =
            this.critic
                .trainableWeights
                .map(
                    weight =>
                        weight.val
                );

        const lossTensor =
            this.criticOptimizer.minimize(
                () => {

                    const predictedValues =
                        this.critic.apply(
                            stateTensor,
                            {
                                training: true
                            }
                        );

                    return tf.losses
                        .meanSquaredError(
                            targetTensor,
                            predictedValues
                        )
                        .mean();

                },
                true,
                criticVariables
            );

        const loss =
            lossTensor
                ? lossTensor.dataSync()[0]
                : 0;

        lossTensor?.dispose();

        stateTensor.dispose();
        targetTensor.dispose();

        return loss;

    }


    async save() {

        if (
            !this.initialized ||
            !this.actor ||
            !this.critic
        ) {
            return;
        }

        await this.actor.save(
            "indexeddb://" +
            "rl-playground-actor"
        );

        await this.critic.save(
            "indexeddb://" +
            "rl-playground-critic"
        );

        console.log(
            "Actor-Critic model saved."
        );

    }


    async load() {

        const loadedActor =
            await tf.loadLayersModel(
                "indexeddb://" +
                "rl-playground-actor"
            );

        const loadedCritic =
            await tf.loadLayersModel(
                "indexeddb://" +
                "rl-playground-critic"
            );

        this.actor?.dispose();
        this.critic?.dispose();

        this.actor =
            loadedActor;

        this.critic =
            loadedCritic;

        /*
         * Optimizerはモデル保存に
         * 含まれないため再生成
         */
        this.actorOptimizer?.dispose?.();
        this.criticOptimizer?.dispose?.();

        this.createOptimizers();

        this.clearTrajectory();

        this.initialized = true;
        this.training = false;

        console.log(
            "Actor-Critic model loaded."
        );

    }


    dispose() {

        this.actor?.dispose();
        this.critic?.dispose();

        this.actor = null;
        this.critic = null;

        /*
         * TensorFlow.jsのOptimizerも破棄
         */
        this.actorOptimizer?.dispose?.();
        this.criticOptimizer?.dispose?.();

        this.actorOptimizer = null;
        this.criticOptimizer = null;

        this.clearTrajectory();

        this.initialized = false;
        this.training = false;

    }

}
