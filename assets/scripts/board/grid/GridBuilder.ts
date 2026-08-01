import { Prefab, instantiate } from 'cc';
import { GridModel }           from './GridModel';
import { GridView }            from './GridView';
import { ResourcesManager }    from '../../resources/ResourcesManager';
import { Context }             from '../../context/Context';

export class GridBuilder {
    private static readonly PREFAB_PATH = 'prefabs/Grid';

    public static async preload(): Promise<void> {
        await Promise.all([ResourcesManager.load(this.PREFAB_PATH, Prefab)]);
    }

    public static build(context: Context): GridModel | null {
        const prefab = ResourcesManager.getCached<Prefab>(this.PREFAB_PATH);
        if (!prefab) {
            console.error('[GridBuilder] Prefab not preloaded — call GridBuilder.preload() first');
            return null;
        }

        const node = instantiate(prefab);
        const view = node.getComponent(GridView);

        if (!view) {
            console.error('[GridBuilder] GridView component not found on prefab');
            return null;
        }

        const grid = new GridModel(view);
        context.registerGrid(grid);

        return grid;
    }
}