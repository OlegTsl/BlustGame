import { Vec2, Vec3 }              from "cc";
import { CELL_SIZE, CellType }     from "../board/cell/CellData";
import { Context }                 from "../context/Context";
import { GRID_HEIGHT, GRID_WIDTH } from "../board/grid/GridData";

let nextId = 0;

export class Helpers {
    public static newCellId(): string {
        return `cell_${++nextId}`;
    }

    public static indexToPosition(index: Vec2): Vec3 {
        const offsetX = -(GRID_WIDTH  * CELL_SIZE) / 2;
        const offsetY = -(GRID_HEIGHT * CELL_SIZE) / 2;
        return new Vec3(offsetX + index.x * CELL_SIZE, offsetY + index.y * CELL_SIZE, 0);
    }

    public static getHorizontalAdjacent(context: Context, index: Vec2, type: CellType): string[] {
        const result: string[] = [];
        
        const current = context.getCellByIndex(index);
        if (current)
            result.push(current.id);

        for (let i = index.x - 1; i >= 0; i--) {
            const cell = context.getCellByIndex(new Vec2(i, index.y));
            if (!cell || cell.type !== type)
                break;
            result.push(cell.id);
        }

        for (let i = index.x + 1; i < GRID_WIDTH; i++) {
            const cell = context.getCellByIndex(new Vec2(i, index.y));
            if (!cell || cell.type !== type)
                break;
            result.push(cell.id);
        }

        return result;
    }

    public static getVerticalAdjacent(context: Context, index: Vec2, type: CellType): string[] {
        const result: string[] = [];

        const current = context.getCellByIndex(index);
        if (current)
            result.push(current.id);

        for (let j = index.y - 1; j >= 0; j--) {
            const cell = context.getCellByIndex(new Vec2(index.x, j));
            if (!cell || cell.type !== type) break;
            result.push(cell.id);
        }

        for (let j = index.y + 1; j < GRID_HEIGHT; j++) {
            const cell = context.getCellByIndex(new Vec2(index.x, j));
            if (!cell || cell.type !== type) break;
            result.push(cell.id);
        }

        return result;
    }
}