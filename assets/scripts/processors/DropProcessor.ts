import { Vec2 }              from 'cc';
import { IProcessor }        from './IProcessor';
import { GameEventsBus }     from '../events/GameEventsBus';
import { Context }           from '../context/Context';
import { CellsRemovedEvent } from '../events/CellsRemovedEvent';
import { CellsDroppedEvent, CellMove, ColumnGap } from '../events/CellsDroppedEvent';
import { GRID_HEIGHT }       from '../board/grid/GridData';
import { CellModel }         from '../board/cell/CellModel';

export class DropProcessor implements IProcessor {
    private eventsBus: GameEventsBus;
    private context:   Context;
    private removedEventBinding: (event: CellsRemovedEvent) => void;

    constructor(eventsBus: GameEventsBus, context: Context) {
        this.eventsBus = eventsBus;
        this.context   = context;
        this.removedEventBinding = this.onCellsRemoved.bind(this);
    }

    public enable(): void {
        this.eventsBus.subscribe(CellsRemovedEvent, this.removedEventBinding);
    }

    public disable(): void {
        this.eventsBus.unsubscribe(CellsRemovedEvent, this.removedEventBinding);
    }

    private onCellsRemoved(event: CellsRemovedEvent): void {
        const columns = new Set<number>();
        for (const info of event.removed) {
            columns.add(info.index.x);
        }

        const moves: CellMove[] = [];
        const gaps:  ColumnGap[] = [];

        for (const x of columns) {
            const emptyCount = this.collapseColumn(x, moves);
            if (emptyCount > 0) {
                gaps.push({ column: x, emptyCount });
            }
        }

        this.eventsBus.publish(new CellsDroppedEvent(moves, gaps));
    }

    private collapseColumn(x: number, moves: CellMove[]): number {
        const columnCells: CellModel[] = [];
        for (let y = 0; y < GRID_HEIGHT; y++) {
            const cell = this.context.getCellByIndex(new Vec2(x, y));
            if (cell) columnCells.push(cell);
        }

        let writeY = 0;
        for (const cell of columnCells) {
            if (cell.index.y !== writeY) {
                const fromIndex = cell.index.clone();
                this.context.moveCell(cell, new Vec2(x, writeY));
                moves.push({ cellId: cell.id, fromIndex, toIndex: cell.index.clone() });
            }
            writeY++;
        }

        return GRID_HEIGHT - writeY;
    }
}