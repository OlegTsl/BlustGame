import { IGameEvent } from './IGameEvent';

export class CellSelectedEvent implements IGameEvent {
    public readonly cellId: string;

    constructor(cellId: string) {
        this.cellId = cellId;
    }
}