import { CellType } from './CellData';

export class CellExtensions {
    public static getSpriteName(type: CellType): string {
        switch (type) {
            case CellType.Red:    return 'cell_red';
            case CellType.Green:  return 'cell_green';
            case CellType.Yellow: return 'cell_yellow';
            case CellType.Blue:   return 'cell_blue';
        }
    }
}