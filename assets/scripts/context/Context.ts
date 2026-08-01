import { math, Vec2 } from 'cc';
import { CellModel }  from '../board/cell/CellModel';
import { GridModel }  from '../board/grid/GridModel';

export class Context {
    private grid:         GridModel | null = null;
    private cellsById:    Map<string, CellModel> = new Map();
    private cellsByIndex: Map<string, CellModel> = new Map();

    public registerCell(cell: CellModel): void {
        this.cellsById.set(cell.id, cell);
        this.updateCellIndex(cell);
    }

    public unregisterCell(cell: CellModel): void {
        this.cellsById.delete(cell.id);
        const key = this.indexKey(cell.index);
        this.cellsByIndex.delete(key);
    }

    public registerGrid(grid: GridModel): void {
        this.grid = grid;
    }

    public getGrid(): GridModel | null {
        return this.grid;
    }

    public getCellById(id: string): CellModel | null {
        return this.cellsById.get(id) ?? null;
    }

    public getCellByIndex(index: math.Vec2): CellModel | null {
        return this.cellsByIndex.get(`${index.x},${index.y}`) ?? null;
    }

    public updateCellIndex(cell: CellModel): void {
        const key = this.indexKey(cell.index);
        this.cellsByIndex.set(key, cell);
    }

    public swapCellIndexes(srcCell: CellModel, dstCell: CellModel): void {
        const srcIndex = srcCell.index.clone();
        const dstIndex = dstCell.index.clone();

        srcCell.setIndex(dstIndex);
        dstCell.setIndex(srcIndex);

        const srcKey = `${srcIndex.x},${srcIndex.y}`;
        const dstKey = `${dstIndex.x},${dstIndex.y}`;

        this.cellsByIndex.set(srcKey, dstCell);
        this.cellsByIndex.set(dstKey, srcCell);
    }

    public moveCell(cell: CellModel, newIndex: Vec2): void {
        const oldKey = this.indexKey(cell.index);
        this.cellsByIndex.delete(oldKey);

        cell.setIndex(newIndex);

        const newKey = this.indexKey(cell.index);
        this.cellsByIndex.set(newKey, cell);
    }

    public clear(): void {
        this.cellsById.clear();
        this.cellsByIndex.clear();
    }

    private indexKey(index: Vec2): string {
        return `${index.x},${index.y}`;
    }
}