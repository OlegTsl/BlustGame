import { Node, Size } from 'cc';
import { GridModel }  from '../board/grid/GridModel';
import { LevelView }  from './LevelView';

export class LevelModel {
    private view: LevelView;

    constructor(view: LevelView) {
        this.view = view;
    }

    public setGrid(grid: GridModel): void {
        grid.setParent(this.view.gridContainer);
    }

    public setParent(parent: Node): void {
        this.view.setParent(parent);
    }

    public getContentSize(): Size {
        return this.view.getContentSize();
    }
}