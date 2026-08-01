class EventBus {

    constructor() {
        this.events = {};
    }

    on(name, callback) {

        if (!this.events[name]) {
            this.events[name] = [];
        }

        this.events[name].push(callback);
    }

    emit(name, data = null) {

        if (!this.events[name]) return;

        for (const callback of this.events[name]) {
            callback(data);
        }

    }

}

const events = new EventBus();