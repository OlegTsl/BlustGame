import { _decorator, Component, SpriteFrame, Sprite, Node, math, Button, tween, Vec3 } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('CellView')
export class CellView extends Component {
    @property(Sprite)
    sprite: Sprite | null = null;

    @property(Button)
    button: Button | null = null;

    private onClickCallback: (() => void) | null = null;

    public setSprite(frame: SpriteFrame): void {
        this.sprite.spriteFrame = frame;
    }

    public setPosition(position: Readonly<math.Vec3>): void {
        this.node.setPosition(position);
    }

    public getPosition(): Vec3 {
        return this.node.getPosition().clone();
    }

    public setParent(parent: Node): void {
        this.node.setParent(parent);
    }

    public setClickHandler(handler: () => void): void {
        this.onClickCallback = handler;
        this.button.node.on(Button.EventType.CLICK, this.onClick, this);
    }

    private onClick(): void {
        this.onClickCallback?.();
    }

    public moveTo(position: Readonly<Vec3>, duration: number): Promise<void> {
        return new Promise((resolve) => {
            tween(this.node)
                .to(duration, { position: position as Vec3 }, { easing: 'quadIn' })
                .call(() => resolve())
                .start();
        });
    }

    public setVisible(visible: boolean): void {
        this.node.active = visible;
    }

    onDestroy(): void {
        this.button.node.off(Button.EventType.CLICK, this.onClick, this);
    }

    public destroyNode(): void {
        this.node.destroy();
    }
}