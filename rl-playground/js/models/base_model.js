class BaseModel {

    constructor(name = "Model") {
        this.name = name;
    }

    reset() {
    }

    act(state) {
        throw new Error("act() must be implemented.");
    }

    train(step) {
    }

}