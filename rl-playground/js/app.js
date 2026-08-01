let env;
let trainer;
let plots;

function setup() {

    env = new Env();

    const observation =
        new Observation(env);

    createCanvas(
        env.windowWidth,
        env.windowHeight
    ).parent("canvas-container");

    frameRate(60);

    trainer =
        new Trainer(
            env,
            observation
        );

    plots = new PlotManager();

    setupUI();
    initializeApp();
}

async function initializeApp() {

    trainer.setLearning(false);

    await switchModel("random");

    events.emit("status", "Ready");
}

function draw() {

    trainer.update();
    env.render();
}

function windowResized() {

    plots?.resize();
}
