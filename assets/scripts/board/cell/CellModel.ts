import { SpriteFrame, Node, Vec3, Vec2 } from 'cc';
import { CellView }         from './CellView';
import { CellType }         from './CellData';
import { ResourcesManager } from '../../resources/ResourcesManager';

export class CellModel {
    private view:  CellView;

    public readonly type:  CellType;
    public readonly index: Vec2;
    public readonly id:    string;

    constructor(view: CellView, type: CellType, index: Vec2, id: string) {
        this.view  = view;
        this.type  = type;
        this.index = index;
        this.id    = id;
    }

    public setSprite(name: string): void {
        const path  = `cells/${name}/spriteFrame`;
        const frame = ResourcesManager.getCached<SpriteFrame>(path);
        if (!frame) {
            console.error(`[CellModel] SpriteFrame not preloaded: ${path}`);
            return;
        }
        this.view.setSprite(frame);
    }

    public setPosition(position: Readonly<Vec3>): void {
        this.view.setPosition(position);
    }

    public getPosition(): Vec3 {
        return this.view.getPosition();
    }

    public setParent(parent: Node): void {
        this.view.setParent(parent);
    }

    public setIndex(index: Vec2): void {
        this.index.x = index.x;
        this.index.y = index.y;
    }

    public setVisible(visible: boolean): void {
        this.view.setVisible(visible);
    }

    public setClickHandler(handler: () => void): void {
        this.view.setClickHandler(handler);
    }

    public moveTo(position: Readonly<Vec3>, duration: number): Promise<void> {
        return this.view.moveTo(position, duration);
    }

    public destroy(): void {
        this.view.destroyNode();
    }
}