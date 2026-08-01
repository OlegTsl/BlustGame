import { Node }      from 'cc';
import { GridView }  from './GridView';
import { CellModel } from '../cell/CellModel';

export class GridModel {
    private view: GridView;

    constructor(gridView: GridView) {
        this.view = gridView;
    }

    public setContentSize(width: number, height: number): void {
        this.view.setContentSize(width, height);
    }

    public setPosition(x: number, y: number): void {
        this.view.setPosition(x, y);
    }

    public setParent(parent: Node): void {
        this.view.setParent(parent);
    }

    public addCell(cell: CellModel): void {
        cell.setParent(this.view.node);
    }
}