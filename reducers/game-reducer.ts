import { flattenDeep, isEqual, isNil } from "lodash";
import { uid } from "uid";
import { Tile, TileMap } from "@/models/tile";

type GameStatus = "ongoing" | "won" | "lost";

type State = {
  board: string[][];
  tiles: TileMap;
  tilesByIds: string[];
  hasChanged: boolean;
  score: number;
  highestScore: number;
  status: GameStatus;
  gridSize: number;
};
type Action =
  | { type: "create_tile"; tile: Tile }
  | { type: "clean_up" }
  | { type: "move_up" }
  | { type: "move_down" }
  | { type: "move_left" }
  | { type: "move_right" }
  | { type: "reset_game"; gridSize?: number }
  | { type: "update_status"; status: GameStatus }
  | { type: "set_highest_score"; highestScore: number }
  | { type: "set_grid_size"; gridSize: number };

export function createBoard(gridSize: number = 4) {
  const board: string[][] = [];

  for (let i = 0; i < gridSize; i += 1) {
    board[i] = new Array(gridSize).fill(undefined);
  }

  return board;
}

export const initialState: State = {
  board: createBoard(4),
  tiles: {},
  tilesByIds: [],
  hasChanged: false,
  score: 0,
  highestScore: 0,
  status: "ongoing",
  gridSize: 4,
};

export default function gameReducer(
  state: State = initialState,
  action: Action
) {
  switch (action.type) {
    case "clean_up": {
      const flattenBoard = flattenDeep(state.board);
      const newTiles: TileMap = flattenBoard.reduce(
        (result, tileId: string) => {
          if (isNil(tileId)) {
            return result;
          }

          return {
            ...result,
            [tileId]: state.tiles[tileId],
          };
        },
        {}
      );

      return {
        ...state,
        tiles: newTiles,
        tilesByIds: Object.keys(newTiles),
        hasChanged: false,
      };
    }
    case "create_tile": {
      const tileId = uid();
      const [x, y] = action.tile.position;

      // Validate position is within bounds
      if (y < 0 || y >= state.gridSize || x < 0 || x >= state.gridSize) {
        console.warn(
          `Invalid tile position: [${x}, ${y}] for grid size ${state.gridSize}`
        );
        return state;
      }

      const newBoard = JSON.parse(JSON.stringify(state.board));

      // Additional safety check - ensure the row exists
      if (!newBoard[y]) {
        console.warn(`Row ${y} does not exist in board`);
        return state;
      }

      newBoard[y][x] = tileId;

      return {
        ...state,
        board: newBoard,
        tiles: {
          ...state.tiles,
          [tileId]: {
            id: tileId,
            ...action.tile,
          },
        },
        tilesByIds: [...state.tilesByIds, tileId],
      };
    }
    case "move_up": {
      const newBoard = createBoard(state.gridSize);
      const newTiles: TileMap = {};
      let hasChanged = false;
      let { score } = state;

      for (let x = 0; x < state.gridSize; x++) {
        let newY = 0;
        let previousTile: Tile | undefined;

        for (let y = 0; y < state.gridSize; y++) {
          const tileId = state.board[y][x];
          const currentTile = state.tiles[tileId];

          if (!isNil(tileId)) {
            if (previousTile?.value === currentTile.value) {
              score += previousTile.value * 2;
              newTiles[previousTile.id as string] = {
                ...previousTile,
                value: previousTile.value * 2,
              };
              newTiles[tileId] = {
                ...currentTile,
                position: [x, newY - 1],
              };
              previousTile = undefined;
              hasChanged = true;
              continue;
            }

            newBoard[newY][x] = tileId;
            newTiles[tileId] = {
              ...currentTile,
              position: [x, newY],
            };
            previousTile = newTiles[tileId];
            if (!isEqual(currentTile.position, [x, newY])) {
              hasChanged = true;
            }
            newY++;
          }
        }
      }
      return {
        ...state,
        board: newBoard,
        tiles: newTiles,
        hasChanged,
        score,
        highestScore: Math.max(score, state.highestScore),
      };
    }
    case "move_down": {
      const newBoard = createBoard(state.gridSize);
      const newTiles: TileMap = {};
      let hasChanged = false;
      let { score } = state;

      for (let x = 0; x < state.gridSize; x++) {
        let newY = state.gridSize - 1;
        let previousTile: Tile | undefined;

        for (let y = state.gridSize - 1; y >= 0; y--) {
          const tileId = state.board[y][x];
          const currentTile = state.tiles[tileId];

          if (!isNil(tileId)) {
            if (previousTile?.value === currentTile.value) {
              score += previousTile.value * 2;
              newTiles[previousTile.id as string] = {
                ...previousTile,
                value: previousTile.value * 2,
              };
              newTiles[tileId] = {
                ...currentTile,
                position: [x, newY + 1],
              };
              previousTile = undefined;
              hasChanged = true;
              continue;
            }

            newBoard[newY][x] = tileId;
            newTiles[tileId] = {
              ...currentTile,
              position: [x, newY],
            };
            previousTile = newTiles[tileId];
            if (!isEqual(currentTile.position, [x, newY])) {
              hasChanged = true;
            }
            newY--;
          }
        }
      }
      return {
        ...state,
        board: newBoard,
        tiles: newTiles,
        hasChanged,
        score,
        highestScore: Math.max(score, state.highestScore),
      };
    }
    case "move_left": {
      const newBoard = createBoard(state.gridSize);
      const newTiles: TileMap = {};
      let hasChanged = false;
      let { score } = state;

      for (let y = 0; y < state.gridSize; y++) {
        let newX = 0;
        let previousTile: Tile | undefined;

        for (let x = 0; x < state.gridSize; x++) {
          const tileId = state.board[y][x];
          const currentTile = state.tiles[tileId];

          if (!isNil(tileId)) {
            if (previousTile?.value === currentTile.value) {
              score += previousTile.value * 2;
              newTiles[previousTile.id as string] = {
                ...previousTile,
                value: previousTile.value * 2,
              };
              newTiles[tileId] = {
                ...currentTile,
                position: [newX - 1, y],
              };
              previousTile = undefined;
              hasChanged = true;
              continue;
            }

            newBoard[y][newX] = tileId;
            newTiles[tileId] = {
              ...currentTile,
              position: [newX, y],
            };
            previousTile = newTiles[tileId];
            if (!isEqual(currentTile.position, [newX, y])) {
              hasChanged = true;
            }
            newX++;
          }
        }
      }
      return {
        ...state,
        board: newBoard,
        tiles: newTiles,
        hasChanged,
        score,
        highestScore: Math.max(score, state.highestScore),
      };
    }
    case "move_right": {
      const newBoard = createBoard(state.gridSize);
      const newTiles: TileMap = {};
      let hasChanged = false;
      let { score } = state;

      for (let y = 0; y < state.gridSize; y++) {
        let newX = state.gridSize - 1;
        let previousTile: Tile | undefined;

        for (let x = state.gridSize - 1; x >= 0; x--) {
          const tileId = state.board[y][x];
          const currentTile = state.tiles[tileId];

          if (!isNil(tileId)) {
            if (previousTile?.value === currentTile.value) {
              score += previousTile.value * 2;
              newTiles[previousTile.id as string] = {
                ...previousTile,
                value: previousTile.value * 2,
              };
              newTiles[tileId] = {
                ...currentTile,
                position: [newX + 1, y],
              };
              previousTile = undefined;
              hasChanged = true;
              continue;
            }

            newBoard[y][newX] = tileId;
            newTiles[tileId] = {
              ...state.tiles[tileId],
              position: [newX, y],
            };
            previousTile = newTiles[tileId];
            if (!isEqual(currentTile.position, [newX, y])) {
              hasChanged = true;
            }
            newX--;
          }
        }
      }
      return {
        ...state,
        board: newBoard,
        tiles: newTiles,
        hasChanged,
        score,
        highestScore: Math.max(score, state.highestScore),
      };
    }
    case "reset_game":
      return {
        ...initialState,
        board: createBoard(action.gridSize || state.gridSize),
        gridSize: action.gridSize || state.gridSize,
        highestScore: state.highestScore,
      };
    case "update_status":
      return {
        ...state,
        status: action.status,
      };
    case "set_highest_score":
      return {
        ...state,
        highestScore: action.highestScore,
      };
    case "set_grid_size":
      return {
        ...initialState,
        board: createBoard(action.gridSize),
        gridSize: action.gridSize,
        highestScore: state.highestScore,
      };
    default:
      return state;
  }
}
