import { GameEventsBus }      from '../events/GameEventsBus';
import { CellSelectedEvent }  from '../events/CellSelectedEvent';
import { Context }            from '../context/Context';
import { CellModel }          from '../board/cell/CellModel';
import { IProcessor }         from './IProcessor';
import { SwapRequestedEvent } from '../events/SwapRequestedEvent';

export class InputProcessor implements IProcessor {
    private eventsBus: GameEventsBus;
    private context:   Context;
    
    private selectedCell:         CellModel | null = null;
    private selectedEventBinding: (event: CellSelectedEvent) => void;

    constructor(eventsBus: GameEventsBus, context: Context) {
        this.eventsBus = eventsBus;
        this.context   = context;

        this.selectedEventBinding = this.onCellSelected.bind(this);
    }

    public enable(): void {
        this.eventsBus.subscribe(CellSelectedEvent, this.selectedEventBinding);
    }

    public disable(): void {
        this.eventsBus.unsubscribe(CellSelectedEvent, this.selectedEventBinding);
    }

    private onCellSelected(event: CellSelectedEvent): void {
        const targetCell = this.context.getCellById(event.cellId);
        if (!targetCell)
            return;

        if (!this.selectedCell) {
            this.selectedCell = targetCell;
            return;
        }

        if (this.selectedCell.id === event.cellId) {
            this.selectedCell = null;
            return;
        }

        if (this.selectedCell.type === targetCell.type)
            return;

        if (this.isAdjacent(targetCell)) {
            this.eventsBus.publish(new SwapRequestedEvent(this.selectedCell.id, targetCell.id));
        }

        this.selectedCell = null;
    }

    private isAdjacent(target: CellModel): boolean {
        const dx = Math.abs(this.selectedCell.index.x - target.index.x);
        const dy = Math.abs(this.selectedCell.index.y - target.index.y);
        return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
    }
}