import { IGameEvent } from './IGameEvent';

export class SwapRequestedEvent implements IGameEvent {
    public readonly srcCellId: string;
    public readonly dstCellId: string;

    constructor(srcCellId: string, dstCellId: string) {
        this.srcCellId = srcCellId;
        this.dstCellId = dstCellId;
    }
}