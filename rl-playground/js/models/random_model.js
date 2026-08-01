


class RandomModel extends BaseModel {

    constructor() {

        super();

        this.name = "Random";
    }

    act() {

        return floor(random(4));
    }
}
