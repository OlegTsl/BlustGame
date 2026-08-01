import { IProcessor }                         from './IProcessor';
import { GameEventsBus }                      from '../events/GameEventsBus';
import { SwapExecutedEvent }                  from '../events/SwapExecutedEvent';
import { Context }                            from '../context/Context';
import { CellsRemovedEvent, RemovedCellInfo } from '../events/CellsRemovedEvent';
import { SwapCompletedEvent }                 from '../events/SwapCompletedEvent';

export class MatchProcessor implements IProcessor {
    private eventsBus: GameEventsBus;
    private context:   Context;
    
    private swapEventBinding: (event: SwapCompletedEvent) => void;

    constructor(eventsBus: GameEventsBus, context: Context) {
        this.eventsBus = eventsBus;
        this.context   = context;

        this.swapEventBinding = this.onSwapExecuted.bind(this);
    }

    public enable(): void {
        this.eventsBus.subscribe(SwapCompletedEvent, this.swapEventBinding);
    }

    public disable(): void {
        this.eventsBus.unsubscribe(SwapCompletedEvent, this.swapEventBinding);
    }

    private onSwapExecuted(event: SwapExecutedEvent): void {
        const removed: RemovedCellInfo[] = [];

        for (const id of event.matches) {
            const cell = this.context.getCellById(id);
            if (!cell)
                continue;

            removed.push({ id: cell.id, index: cell.index.clone() });

            this.context.unregisterCell(cell);
            cell.destroy();
        }

        if (removed.length === 0)
            return;

        this.eventsBus.publish(new CellsRemovedEvent(removed));
    }
}