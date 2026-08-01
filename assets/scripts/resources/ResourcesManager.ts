import { Asset, resources } from 'cc';

type AssetCtor<T extends Asset> = new (...args: any[]) => T;

export class ResourcesManager {
    private static cache:   Map<string, Asset>          = new Map();
    private static pending: Map<string, Promise<Asset>> = new Map();

    public static async load<T extends Asset>(path: string, type: AssetCtor<T>): Promise<T> {
        const cached = this.cache.get(path);
        if (cached)
            return cached as T;

        const pending = this.pending.get(path);
        if (pending)
            return pending as Promise<T>;

        const promise = this.loadAsset(path, type);
        this.pending.set(path, promise);

        try {
            const asset = await promise;
            this.cache.set(path, asset);
            return asset;
        } finally {
            this.pending.delete(path);
        }
    }

    public static async prewarm<T extends Asset>(paths: string[], type: AssetCtor<T>): Promise<void> {
        await Promise.all(paths.map(path => this.load(path, type)));
    }

    public static getCached<T extends Asset>(path: string): T | null {
        return (this.cache.get(path) as T) ?? null;
    }

    public static unload(path: string): void {
        if (!this.cache.has(path))
            return;

        resources.release(path);
        this.cache.delete(path);
    }

    public static clear(): void {
        for (const path of this.cache.keys()) {
            resources.release(path);
        }
        this.cache.clear();
        this.pending.clear();
    }

    private static loadAsset<T extends Asset>(path: string, type: AssetCtor<T>): Promise<T> {
        return new Promise((resolve, reject) => {
            resources.load(path, type, (err, asset) => {
                if (err) {
                    reject(err);
                } else if (!asset) {
                    reject(new Error(`[ResourcesManager] Asset not found: ${path}`));
                } else {
                    resolve(asset);
                }
            });
        });
    }
}