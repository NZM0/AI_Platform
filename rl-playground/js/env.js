class Env {

    constructor(nGridW = 32, nGridH = 16, gridScale = 16) {

        this.gridScale = gridScale;

        this.nGridW = nGridW;
        this.nGridH = nGridH;

        this.windowWidth = nGridW * gridScale;
        this.windowHeight = nGridH * gridScale;

        this.maxSteps = 300;

        this.episode = 0;
        this.stepCount = 0;
        this.totalReward = 0;

        this.reset(false);
    }

    randomPosition() {

        return createVector(
            floor(random(this.nGridW)),
            floor(random(this.nGridH))
        );
    }

    reset(incrementEpisode = true) {

        this.agent = new Agent(
            this.nGridW,
            this.nGridH
        );

        this.goal = this.randomPosition();

        this.foods = [];
        this.poisons = [];

        for (let i = 0; i < 10; i++) {
            this.foods.push(this.randomPosition());
            this.poisons.push(this.randomPosition());
        }

        this.stepCount = 0;
        this.totalReward = 0;

        if (incrementEpisode) {
            this.episode++;
        }

        return this.getState();
    }

    getHead() {

        return this.agent.body[
            this.agent.body.length - 1
        ];
    }

    getState() {

        const head = this.getHead();

        return {
            head: {
                x: head.x,
                y: head.y
            },

            direction: {
                x: this.agent.direction.x,
                y: this.agent.direction.y
            },

            goal: {
                x: this.goal.x,
                y: this.goal.y
            },

            foods: this.foods.map(food => ({
                x: food.x,
                y: food.y
            })),

            poisons: this.poisons.map(poison => ({
                x: poison.x,
                y: poison.y
            })),

            length: this.agent.body.length
        };
    }

    resetFood(index) {
        this.foods[index] = this.randomPosition();
    }

    resetPoison(index) {
        this.poisons[index] = this.randomPosition();
    }

    eatFood() {

        const head = this.getHead();

        for (let i = 0; i < this.foods.length; i++) {

            const food = this.foods[i];

            if (
                head.x === food.x &&
                head.y === food.y
            ) {
                this.agent.grow();
                this.resetFood(i);

                return true;
            }
        }

        return false;
    }

    eatPoison() {

        const head = this.getHead();

        for (let i = 0; i < this.poisons.length; i++) {

            const poison = this.poisons[i];

            if (
                head.x === poison.x &&
                head.y === poison.y
            ) {
                this.agent.shrink();
                this.resetPoison(i);

                return true;
            }
        }

        return false;
    }

    reachedGoal() {

        const head = this.getHead();

        if (!head || !this.goal) {
            return false;
        }

        return (
            head.x === this.goal.x &&
            head.y === this.goal.y
        );
    }

    hitWall() {

        const head = this.getHead();

        return (
            head.x < 0 ||
            head.x >= this.nGridW ||
            head.y < 0 ||
            head.y >= this.nGridH
        );
    }

    setDirection(action) {

        switch (action) {

            case 0:
                this.agent.direction = createVector(0, -1);
                break;

            case 1:
                this.agent.direction = createVector(1, 0);
                break;

            case 2:
                this.agent.direction = createVector(0, 1);
                break;

            case 3:
                this.agent.direction = createVector(-1, 0);
                break;
        }
    }

    step(action) {

        this.setDirection(action);
        this.agent.update();

        this.stepCount++;

        const ateFood = this.eatFood();
        const atePoison = this.eatPoison();
        const reachedGoal = this.reachedGoal();
        const hitWall = this.hitWall();
        const timedOut = this.stepCount >= this.maxSteps;

        let reward = -0.01;

        if (ateFood) {
            reward += 1;
        }

        if (atePoison) {
            reward -= 1;
        }

        if (reachedGoal) {
            reward += 10;
        }

        if (hitWall) {
            reward -= 5;
        }

        const done =
            reachedGoal ||
            hitWall ||
            timedOut;

        this.totalReward += reward;

        return {
            state: this.getState(),
            reward,
            done,

            info: {
                ateFood,
                atePoison,
                reachedGoal,
                hitWall,
                timedOut,

                episode: this.episode,
                stepCount: this.stepCount,
                totalReward: this.totalReward
            }
        };
    }

    render() {

        background(220);
        noStroke();

        fill("orange");

        for (const food of this.foods) {
            rect(
                food.x * this.gridScale,
                food.y * this.gridScale,
                this.gridScale,
                this.gridScale
            );
        }

        fill("purple");

        for (const poison of this.poisons) {
            rect(
                poison.x * this.gridScale,
                poison.y * this.gridScale,
                this.gridScale,
                this.gridScale
            );
        }

        fill("green");

        rect(
            this.goal.x * this.gridScale,
            this.goal.y * this.gridScale,
            this.gridScale,
            this.gridScale
        );

        fill("black");

        for (const body of this.agent.body) {
            rect(
                body.x * this.gridScale,
                body.y * this.gridScale,
                this.gridScale,
                this.gridScale
            );
        }
    }
}
