import { Vec2 }       from 'cc';
import { IGameEvent } from './IGameEvent';

export interface BoardFallEntry {
    readonly cellId:    string;
    readonly fromIndex: Vec2;
    readonly toIndex:   Vec2;
}

export class BoardFallEvent implements IGameEvent {
    public readonly entries: BoardFallEntry[];

    constructor(entries: BoardFallEntry[]) {
        this.entries = entries;
    }
}