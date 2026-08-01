import { IProcessor }         from './IProcessor';
import { GameEventsBus }      from '../events/GameEventsBus';
import { SwapRequestedEvent } from '../events/SwapRequestedEvent';
import { Context }            from '../context/Context';
import { Helpers }            from '../helpers/Helpers';
import { SwapExecutedEvent }  from '../events/SwapExecutedEvent';
import { SwapFailedEvent }    from '../events/SwapFailedEvent';

export class SwapProcessor implements IProcessor {
    private eventsBus: GameEventsBus;
    private context:   Context;
    private swapEventBinding: (event: SwapRequestedEvent) => void;

    constructor(eventsBus: GameEventsBus, context: Context) {
        this.eventsBus = eventsBus;
        this.context   = context;
        this.swapEventBinding = this.onSwapRequested.bind(this);
    }

    public enable(): void {
        this.eventsBus.subscribe(SwapRequestedEvent, this.swapEventBinding);
    }

    public disable(): void {
        this.eventsBus.unsubscribe(SwapRequestedEvent, this.swapEventBinding);
    }

    private onSwapRequested(event: SwapRequestedEvent): void {
        const srcCell = this.context.getCellById(event.srcCellId);
        const dstCell = this.context.getCellById(event.dstCellId);

        if (!srcCell || !dstCell)
            return;

        this.context.swapCellIndexes(srcCell, dstCell);

        const srcHAdjustments = Helpers.getHorizontalAdjacent(this.context, srcCell.index, srcCell.type);
        const srcVAdjustments = Helpers.getVerticalAdjacent(this.context, srcCell.index, srcCell.type);
        const dstHAdjustments = Helpers.getHorizontalAdjacent(this.context, dstCell.index, dstCell.type);
        const dstVAdjustments = Helpers.getVerticalAdjacent(this.context, dstCell.index, dstCell.type);

        const matchedIds = new Set<string>();

        if (srcHAdjustments.length > 2) for (const id of srcHAdjustments) matchedIds.add(id);
        if (srcVAdjustments.length > 2) for (const id of srcVAdjustments) matchedIds.add(id);
        if (dstHAdjustments.length > 2) for (const id of dstHAdjustments) matchedIds.add(id);
        if (dstVAdjustments.length > 2) for (const id of dstVAdjustments) matchedIds.add(id);

        if (matchedIds.size === 0) {
            this.context.swapCellIndexes(srcCell, dstCell);
            this.eventsBus.publish(new SwapFailedEvent(srcCell.id, dstCell.id));
            return;
        }

        this.eventsBus.publish(new SwapExecutedEvent(
            srcCell.id, dstCell.id, Array.from(matchedIds)));
    }
}