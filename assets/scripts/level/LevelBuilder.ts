import { Prefab, instantiate, resources } from 'cc';
import { LevelModel }       from './LevelModel';
import { LevelView }        from './LevelView';
import { ResourcesManager } from '../resources/ResourcesManager';

export class LevelBuilder {
    private static readonly PREFAB_PATH = 'prefabs/Level';
    
    public static async preload(): Promise<void> {
        await Promise.all([ResourcesManager.load(this.PREFAB_PATH, Prefab)]);
    }

    public static build(): LevelModel | null {
        const prefab = ResourcesManager.getCached<Prefab>(this.PREFAB_PATH);
        if (!prefab) {
            console.error('[LevelBuilder] Prefab not preloaded — call LevelBuilder.preload() first');
            return null;
        }

        const node = instantiate(prefab);
        const view = node.getComponent(LevelView);

        if (!view) {
            console.error('[LevelBuilder] LevelView component not found on prefab');
            return null;
        }

        return new LevelModel(view);
    }
}