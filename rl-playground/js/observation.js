

class Observation {

    constructor(env) {

        this.env = env;

    }

    getState() {

        return this.env.getState();

    }

    getVector() {

        const state = this.getState();

        const gridWidth = this.env.nGridW;
        const gridHeight = this.env.nGridH;

        const head = state.head;

        const nearestFood =
            this.findNearest(
                head,
                state.foods
            );

        const nearestPoison =
            this.findNearest(
                head,
                state.poisons
            );

        return [

            head.x / (gridWidth - 1),
            head.y / (gridHeight - 1),

            state.direction.x,
            state.direction.y,

            (state.goal.x - head.x) / gridWidth,
            (state.goal.y - head.y) / gridHeight,

            nearestFood
                ? (nearestFood.x - head.x) / gridWidth
                : 0,

            nearestFood
                ? (nearestFood.y - head.y) / gridHeight
                : 0,

            nearestPoison
                ? (nearestPoison.x - head.x) / gridWidth
                : 0,

            nearestPoison
                ? (nearestPoison.y - head.y) / gridHeight
                : 0

        ];

    }

    findNearest(head, objects) {

        if (objects.length === 0) {
            return null;
        }

        let nearest = null;
        let best = Infinity;

        for (const object of objects) {

            const dx = object.x - head.x;
            const dy = object.y - head.y;

            const d = dx * dx + dy * dy;

            if (d < best) {

                best = d;
                nearest = object;

            }

        }

        return nearest;

    }

}