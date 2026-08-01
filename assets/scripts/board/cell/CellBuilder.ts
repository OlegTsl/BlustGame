import { Prefab, SpriteFrame, instantiate, Vec2 } from 'cc';
import { CellModel }        from './CellModel';
import { CellView }         from './CellView';
import { CellType }         from './CellData';
import { CellExtensions }   from './CellExtensions';
import { Helpers }          from '../../helpers/Helpers';
import { Context }          from '../../context/Context';
import { ResourcesManager } from '../../resources/ResourcesManager';

export class CellBuilder {
    private static readonly PREFAB_PATH = 'prefabs/Cell';

    public static async preload(): Promise<void> {
        await Promise.all([
            ResourcesManager.load(this.PREFAB_PATH, Prefab),
            ResourcesManager.prewarm(this.allSpritePaths(), SpriteFrame),
        ]);
    }

    public static build(context: Context, type: CellType, index: Vec2): CellModel | null {
        const prefab = ResourcesManager.getCached<Prefab>(this.PREFAB_PATH);
        if (!prefab) {
            console.error('[CellBuilder] Prefab not preloaded — call CellBuilder.preload() first');
            return null;
        }

        const node = instantiate(prefab);
        const view = node.getComponent(CellView);
        if (!view) {
            console.error('[CellBuilder] CellView component not found on prefab');
            return null;
        }

        const cell = new CellModel(view, type, index, Helpers.newCellId());
        cell.setSprite(CellExtensions.getSpriteName(type));

        context.registerCell(cell);
        return cell;
    }

    private static allSpritePaths(): string[] {
        const typeKeys = Object.values(CellType).filter(v => typeof v === 'number') as CellType[];
        return typeKeys.map(type => `cells/${CellExtensions.getSpriteName(type)}/spriteFrame`);
    }
}