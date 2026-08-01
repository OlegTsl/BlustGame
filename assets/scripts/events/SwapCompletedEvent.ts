import { IGameEvent } from './IGameEvent';

export class SwapCompletedEvent implements IGameEvent {
    public readonly srcCellId: string;
    public readonly dstCellId: string;
    public readonly matches:   string[];

    constructor(srcCellId: string, dstCellId: string, matches: string[]) {
        this.srcCellId = srcCellId;
        this.dstCellId = dstCellId;
        this.matches   = matches;
    }
}