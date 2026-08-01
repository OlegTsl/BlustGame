import { Vec2 }       from 'cc';
import { IGameEvent } from './IGameEvent';

export interface RemovedCellInfo {
    readonly id:    string;
    readonly index: Vec2;
}

export class CellsRemovedEvent implements IGameEvent {
    public readonly removed: RemovedCellInfo[];

    constructor(removed: RemovedCellInfo[]) {
        this.removed = removed;
    }
}