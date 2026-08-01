import { Vec2 }       from 'cc';
import { IGameEvent } from './IGameEvent';

export interface CellMove {
    readonly cellId:    string;
    readonly fromIndex: Vec2;
    readonly toIndex:   Vec2;
}

export interface ColumnGap {
    readonly column:     number;
    readonly emptyCount: number;
}

export class CellsDroppedEvent implements IGameEvent {
    public readonly moves: CellMove[];
    public readonly gaps:  ColumnGap[];

    constructor(moves: CellMove[], gaps: ColumnGap[]) {
        this.moves = moves;
        this.gaps  = gaps;
    }
}