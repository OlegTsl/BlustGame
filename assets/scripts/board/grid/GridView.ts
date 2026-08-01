import { _decorator, Component, UITransform, Size, Node } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('GridView')
export class GridView extends Component {
    @property(UITransform)
    uiTransform: UITransform | null = null;

    public setContentSize(width: number, height: number): void {
        this.uiTransform.setContentSize(new Size(width, height));
    }

    public setPosition(x: number, y: number): void {
        this.node.setPosition(x, y);
    }

    public setParent(parent: Node): void {
        this.node.setParent(parent);
    }
}