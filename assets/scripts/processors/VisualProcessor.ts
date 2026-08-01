import { IProcessor }         from './IProcessor';
import { GameEventsBus }      from '../events/GameEventsBus';
import { SwapExecutedEvent }  from '../events/SwapExecutedEvent';
import { Context }            from '../context/Context';
import { Helpers }            from '../helpers/Helpers';
import { BoardFallEvent }     from '../events/BoardFallEvent';
import { SwapFailedEvent }    from '../events/SwapFailedEvent';
import { SwapCompletedEvent } from '../events/SwapCompletedEvent';
import { BoardSettledEvent }  from '../events/BoardSettledEvent';

export class VisualProcessor implements IProcessor {
    private eventsBus:        GameEventsBus;
    private context:          Context;

    private fallEventBinding:  (event: BoardFallEvent)    => void;
    private swapEventBinding:  (event: SwapExecutedEvent) => void;
    private swapFailedBinding: (event: SwapFailedEvent)   => void;

    constructor(eventsBus: GameEventsBus, context: Context) {
        this.eventsBus = eventsBus;
        this.context   = context;
        
        this.fallEventBinding  = this.onBoardFall.bind(this);
        this.swapEventBinding  = this.onSwapCompleted.bind(this);
        this.swapFailedBinding = this.onSwapFailed.bind(this);
    }

    public enable(): void {
        this.eventsBus.subscribe(SwapExecutedEvent, this.swapEventBinding);
        this.eventsBus.subscribe(SwapFailedEvent,   this.swapFailedBinding);
        this.eventsBus.subscribe(BoardFallEvent,    this.fallEventBinding);
    }

    public disable(): void {
        this.eventsBus.unsubscribe(SwapExecutedEvent, this.swapEventBinding);
        this.eventsBus.unsubscribe(SwapFailedEvent,   this.swapFailedBinding);
        this.eventsBus.unsubscribe(BoardFallEvent,    this.fallEventBinding);
    }

    private async onBoardFall(event: BoardFallEvent): Promise<void> {
        const animations: Promise<void>[] = [];

        for (const entry of event.entries) {
            const cell = this.context.getCellById(entry.cellId);
            if (!cell)
                continue;

            const fromPos = Helpers.indexToPosition(entry.fromIndex);
            const toPos   = Helpers.indexToPosition(entry.toIndex);

            cell.setPosition(fromPos);
            cell.setVisible(true);

            const distance = Math.abs(entry.toIndex.y - entry.fromIndex.y);
            const duration = Math.max(0.12, distance * 0.08);

            animations.push(cell.moveTo(toPos, duration));
        }

        await Promise.all(animations);
        this.eventsBus.publish(new BoardSettledEvent());
    }

    private async onSwapCompleted(event: SwapExecutedEvent): Promise<void> {
        const srcCell = this.context.getCellById(event.srcCellId);
        const dstCell = this.context.getCellById(event.dstCellId);
        
        if (!srcCell || !dstCell)
            return;

        const srcTargetPos = Helpers.indexToPosition(srcCell.index);
        const dstTargetPos = Helpers.indexToPosition(dstCell.index);
        const srcStartPos  = Helpers.indexToPosition(dstCell.index);
        const dstStartPos  = Helpers.indexToPosition(srcCell.index);

        srcCell.setPosition(srcStartPos);
        dstCell.setPosition(dstStartPos);

        await Promise.all([
            srcCell.moveTo(srcTargetPos, 0.2),
            dstCell.moveTo(dstTargetPos, 0.2),
        ]);

        this.eventsBus.publish(new SwapCompletedEvent(
            event.srcCellId, event.dstCellId, event.matches
        ));
    }

    private async onSwapFailed(event: SwapFailedEvent): Promise<void> {
        const srcCell = this.context.getCellById(event.srcCellId);
        const dstCell = this.context.getCellById(event.dstCellId);
        
        if (!srcCell || !dstCell)
            return;

        const srcOwnPos = Helpers.indexToPosition(srcCell.index);
        const dstOwnPos = Helpers.indexToPosition(dstCell.index);

        await Promise.all([
            srcCell.moveTo(dstOwnPos, 0.15),
            dstCell.moveTo(srcOwnPos, 0.15),
        ]);

        await Promise.all([
            srcCell.moveTo(srcOwnPos, 0.15),
            dstCell.moveTo(dstOwnPos, 0.15),
        ]);

        srcCell.setPosition(srcOwnPos);
        dstCell.setPosition(dstOwnPos);
    }
}