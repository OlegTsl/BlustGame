import { CellSelectedEvent } from "../../events/CellSelectedEvent";
import { GameEventsBus }     from "../../events/GameEventsBus";
import { CellModel }         from "./CellModel";

export class CellController {
    constructor(cell: CellModel, eventsBus: GameEventsBus) {
        cell.setClickHandler(() => {
            eventsBus.publish(new CellSelectedEvent(cell.id));
        });
    }
}