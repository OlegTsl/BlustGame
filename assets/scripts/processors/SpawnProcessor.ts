import { Vec2 }                    from 'cc';
import { IProcessor }              from './IProcessor';
import { GameEventsBus }           from '../events/GameEventsBus';
import { Context }                 from '../context/Context';
import { CellsDroppedEvent }       from '../events/CellsDroppedEvent';
import { BoardFallEvent, BoardFallEntry } from '../events/BoardFallEvent';
import { CellBuilder }             from '../board/cell/CellBuilder';
import { CellController }          from '../board/cell/CellController';
import { CellType }                from '../board/cell/CellData';
import { GRID_HEIGHT }             from '../board/grid/GridData';
import { Helpers } from '../helpers/Helpers';

export class SpawnProcessor implements IProcessor {
    private eventsBus: GameEventsBus;
    private context:   Context;
    private droppedEventBinding: (event: CellsDroppedEvent) => void;

    constructor(eventsBus: GameEventsBus, context: Context) {
        this.eventsBus = eventsBus;
        this.context   = context;
        this.droppedEventBinding = this.onCellsDropped.bind(this);
    }

    public enable(): void {
        this.eventsBus.subscribe(CellsDroppedEvent, this.droppedEventBinding);
    }

    public disable(): void {
        this.eventsBus.unsubscribe(CellsDroppedEvent, this.droppedEventBinding);
    }

    private onCellsDropped(event: CellsDroppedEvent): void {
        const entries: BoardFallEntry[] = event.moves.map(move => ({
            cellId:    move.cellId,
            fromIndex: move.fromIndex,
            toIndex:   move.toIndex,
        }));

        for (const gap of event.gaps) {
            for (let n = 0; n < gap.emptyCount; n++) {
                const entry = this.spawnCell(gap.column, gap.emptyCount, n);
                if (entry)
                    entries.push(entry);
            }
        }

        this.eventsBus.publish(new BoardFallEvent(entries));
    }

    private spawnCell(column: number, emptyCount: number, n: number): BoardFallEntry | null {
        const toIndex   = new Vec2(column, GRID_HEIGHT - emptyCount + n);
        const fromIndex = new Vec2(column, GRID_HEIGHT + n);
        const type      = this.randomType();

        const cell = CellBuilder.build(this.context, type, toIndex);
        if (!cell) {
            console.error(`[SpawnProcessor] Failed to spawn cell at column ${column}`);
            return null;
        }

        cell.setPosition(Helpers.indexToPosition(fromIndex));
        cell.setVisible(false);

        let grid = this.context.getGrid();
        grid.addCell(cell);

        new CellController(cell, this.eventsBus);
        return { cellId: cell.id, fromIndex, toIndex };
    }

    private randomType(): CellType {
        const typeKeys = Object.values(CellType).filter(v => typeof v === 'number') as CellType[];
        return typeKeys[Math.floor(Math.random() * typeKeys.length)];
    }
}