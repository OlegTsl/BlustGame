import { Vec2 }                    from 'cc';
import { IProcessor }              from './IProcessor';
import { GameEventsBus }           from '../events/GameEventsBus';
import { BoardSettledEvent }       from '../events/BoardSettledEvent';
import { Helpers }                 from '../helpers/Helpers';
import { Context }                 from '../context/Context';
import { GRID_HEIGHT, GRID_WIDTH } from '../board/grid/GridData';
import { SwapCompletedEvent }      from '../events/SwapCompletedEvent';


export class MatchCheckProcessor implements IProcessor {
    private eventsBus: GameEventsBus;
    private context:   Context;
    private boundHandler: (event: BoardSettledEvent) => void;

    constructor(eventsBus: GameEventsBus, context: Context) {
        this.eventsBus = eventsBus;
        this.context   = context;
        this.boundHandler = this.onBoardSettled.bind(this);
    }

    public enable(): void {
        this.eventsBus.subscribe(BoardSettledEvent, this.boundHandler);
    }

    public disable(): void {
        this.eventsBus.unsubscribe(BoardSettledEvent, this.boundHandler);
    }

    private onBoardSettled(): void {
        const matchedIds = new Set<string>();

        for (let x = 0; x < GRID_WIDTH; x++) {
            for (let y = 0; y < GRID_HEIGHT; y++) {
                const cell = this.context.getCellByIndex(new Vec2(x, y));
                if (!cell) continue;

                const h = Helpers.getHorizontalAdjacent(this.context, new Vec2(x, y), cell.type);
                const v = Helpers.getVerticalAdjacent(this.context, new Vec2(x, y), cell.type);

                if (h.length > 2) for (const id of h) matchedIds.add(id);
                if (v.length > 2) for (const id of v) matchedIds.add(id);
            }
        }

        if (matchedIds.size === 0) return;

        this.eventsBus.publish(new SwapCompletedEvent('', '', Array.from(matchedIds)));
    }
}