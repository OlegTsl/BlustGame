import { _decorator, Component, Vec2, Vec3 } from 'cc';
import { LevelBuilder }            from './LevelBuilder';
import { GridBuilder }             from '../board/grid/GridBuilder';
import { CellBuilder }             from '../board/cell/CellBuilder';
import { LevelModel }              from './LevelModel';
import { GridModel }               from '../board/grid/GridModel';
import { Context }                 from '../context/Context';
import { CELL_SIZE, CellType }     from '../board/cell/CellData';
import { GRID_HEIGHT, GRID_WIDTH } from '../board/grid/GridData';
import { GameEventsBus }           from '../events/GameEventsBus';
import { CellController }          from '../board/cell/CellController';
import { ProcessorRegistry }       from '../processors/ProcessorRegistry';
import { InputProcessor }          from '../processors/InputProcessor';
import { SwapProcessor }           from '../processors/SwapProcessor';
import { VisualProcessor }         from '../processors/VisualProcessor';
import { MatchProcessor }          from '../processors/MatchProcessor';
import { DropProcessor }           from '../processors/DropProcessor';
import { SpawnProcessor }          from '../processors/SpawnProcessor';
import { MatchCheckProcessor }     from '../processors/MatchCheckProcessor';

const { ccclass } = _decorator;

@ccclass('LevelController')
export class LevelController extends Component {
    private level: LevelModel | null = null;
    private grid:  GridModel  | null = null;

    private context:           Context;
    private gameEventsBus:     GameEventsBus;
    private processorRegistry: ProcessorRegistry;

    start(): void {
        this.context           = new Context();
        this.gameEventsBus     = new GameEventsBus();
        this.processorRegistry = new ProcessorRegistry();
        
        this.registerProcessors();
        this.createLevel();
    }

    private registerProcessors(): void {
        this.processorRegistry.register(new InputProcessor(this.gameEventsBus, this.context));
        this.processorRegistry.register(new SwapProcessor(this.gameEventsBus, this.context));
        this.processorRegistry.register(new MatchProcessor(this.gameEventsBus, this.context));
        this.processorRegistry.register(new DropProcessor(this.gameEventsBus, this.context));
        this.processorRegistry.register(new SpawnProcessor(this.gameEventsBus, this.context));
        this.processorRegistry.register(new VisualProcessor(this.gameEventsBus, this.context));
        this.processorRegistry.register(new MatchCheckProcessor(this.gameEventsBus, this.context));
        this.processorRegistry.enableAll();
    }

    private async createLevel(): Promise<void> {
        await LevelBuilder.preload();
        this.level = LevelBuilder.build();
        
        if (!this.level) {
            console.error('[LevelController] Failed to create level');
            return;
        }

        await GridBuilder.preload();
        this.grid = GridBuilder.build(this.context);

        if (!this.grid) {
            console.error('[LevelController] Failed to create grid');
            return;
        }

        this.grid.setContentSize(GRID_WIDTH * CELL_SIZE, GRID_HEIGHT * CELL_SIZE);        
        this.level.setGrid(this.grid);
        this.level.setParent(this.node);

        await this.createCells();
    }

    private async createCells(): Promise<void> {
        const typeKeys = Object.values(CellType).filter(v => typeof v === 'number') as CellType[];
        await CellBuilder.preload();

        const offsetX = -(GRID_WIDTH  * CELL_SIZE) / 2;
        const offsetY = -(GRID_HEIGHT * CELL_SIZE) / 2;

        for (let x = 0; x < GRID_WIDTH; x++) {
            for (let y = 0; y < GRID_HEIGHT; y++) {
                const randomType = typeKeys[Math.floor(Math.random() * typeKeys.length)];
                
                let model = CellBuilder.build(this.context, randomType, new Vec2(x, y));
                model.setPosition(new Vec3(offsetX + model.index.x * CELL_SIZE,
                    offsetY + model.index.y * CELL_SIZE, 0));

                this.grid.addCell(model);
                new CellController(model, this.gameEventsBus);
            }
        }
    }
}