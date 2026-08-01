import { IGameEvent } from "./IGameEvent";

type EventCtor<T extends IGameEvent> = new (...args: any[]) => T;

export class GameEventsBus {
    private handlers = new Map<Function, Array<(event: any) => void>>();

    public subscribe<T extends IGameEvent>(eventCtor: EventCtor<T>, handler: (event: T) => void): void {
        if (!this.handlers.has(eventCtor)) {
            this.handlers.set(eventCtor, []);
        }
        this.handlers.get(eventCtor)!.push(handler);
    }

    public unsubscribe<T extends IGameEvent>(eventCtor: EventCtor<T>, handler: (event: T) => void): void {
        const list = this.handlers.get(eventCtor);
        if (!list)
            return;

        const index = list.indexOf(handler);
        if (index !== -1)
            list.splice(index, 1);
    }

    public publish<T extends IGameEvent>(event: T): void {
        const list = this.handlers.get(event.constructor as Function);
        if (!list)
            return;

        for (const handler of list) {
            handler(event);
        }
    }

    public clear(): void {
        this.handlers.clear();
    }
}