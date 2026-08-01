import { IProcessor } from './IProcessor';

export class ProcessorRegistry {
    private processors: IProcessor[] = [];

    public register(processor: IProcessor): void {
        this.processors.push(processor);
    }

    public enableAll(): void {
        for (const p of this.processors) {
            p.enable();
        }
    }

    public disableAll(): void {
        for (const p of this.processors) {
            p.disable();
        }
    }

    public clear(): void {
        this.disableAll();
        this.processors = [];
    }
}