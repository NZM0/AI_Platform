

class Agent {

    constructor(nGridW=32, nGridH=16) {
        this.nGridW = nGridW;
        this.nGridH = nGridH;
        this.body = [];
        this.body.push(
            createVector(
                Math.floor(this.nGridW / 2),
                Math.floor(this.nGridH / 2)
            )
        );
        // this.direction = createVector();
        this.direction = createVector(1,0);
        this.length = 0;
    }

    update() {
        let head = this.body[this.body.length - 1].copy()
        this.body.shift();
        head.x += this.direction.x;
        head.y += this.direction.y;
        this.body.push(head);
    }

    grow() {
        let head = this.body[this.body.length - 1].copy();
        this.length++;
        this.body.push(head);
    }

    shrink() {
        if (this.body.length > 1) {
            this.body.pop();
        }
    }

    getAction(state) {
        return 1;
    }
}