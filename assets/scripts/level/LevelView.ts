import { _decorator, Component, Node, Size, UITransform } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('LevelView')
export class LevelView extends Component {
    @property(Node)
    gridContainer: Node | null = null;

    @property(UITransform)
    uiTransform: UITransform | null = null;

    public setParent(parent: Node): void {
        this.node.setParent(parent);
    }

    public getContentSize(): Size {
        return this.uiTransform.contentSize;
    }
}