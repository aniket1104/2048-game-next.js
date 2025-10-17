import {
  PropsWithChildren,
  createContext,
  useCallback,
  useEffect,
  useReducer,
  useState,
} from "react";
import { isNil, throttle } from "lodash";
import {
  gameWinTileValue,
  mergeAnimationDuration,
  tileCountPerDimension,
} from "@/constants";
import { Tile } from "@/models/tile";
import gameReducer, {
  initialState,
  createBoard,
} from "@/reducers/game-reducer";

type MoveDirection = "move_up" | "move_down" | "move_left" | "move_right";

export const GameContext = createContext({
  score: 0,
  highestScore: 0,
  globalHighScore: 0,
  gridSize: 4,
  status: "ongoing",
  isInitialized: false,
  moveTiles: (_: MoveDirection) => {},
  getTiles: () => [] as Tile[],
  startGame: () => {},
  setGridSize: (_: number) => {},
});

// Get initial grid size from localStorage before creating state
const getInitialGridSize = () => {
  if (typeof window === "undefined") return 4;
  const storedGridSize = localStorage.getItem("gridSize");
  if (storedGridSize) {
    const gridSize = parseInt(storedGridSize, 10);
    if (gridSize >= 3 && gridSize <= 6) {
      return gridSize;
    }
  }
  return 4;
};

const getInitialState = () => {
  const gridSize = getInitialGridSize();
  return {
    ...initialState,
    gridSize,
    board: createBoard(gridSize),
  };
};

export default function GameProvider({ children }: PropsWithChildren) {
  const [gameState, dispatch] = useReducer(gameReducer, getInitialState());
  const [globalHighScore, setGlobalHighScore] = useState(0);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load highest score on mount and ensure grid size is saved
  useEffect(() => {
    const storedHighScore = localStorage.getItem("highestScore");
    if (storedHighScore) {
      dispatch({
        type: "set_highest_score",
        highestScore: parseInt(storedHighScore, 10),
      });
    }

    // Ensure the current grid size is saved to localStorage
    localStorage.setItem("gridSize", gameState.gridSize.toString());

    // Fetch global high score
    fetchGlobalHighScore();
    setIsInitialized(true);
  }, []);

  // Save highest score to localStorage whenever it changes
  useEffect(() => {
    if (gameState.highestScore > 0) {
      localStorage.setItem("highestScore", gameState.highestScore.toString());
    }
  }, [gameState.highestScore]);

  // Save grid size to localStorage whenever it changes
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem("gridSize", gameState.gridSize.toString());
    }
  }, [gameState.gridSize, isInitialized]);

  // Submit score to database when game ends
  useEffect(() => {
    if (gameState.status === "lost" || gameState.status === "won") {
      if (gameState.score > 0) {
        submitScoreToDatabase(gameState.score);
      }
    }
  }, [gameState.status]);

  const fetchGlobalHighScore = async () => {
    try {
      const response = await fetch("/api/leaderboard/highest");
      if (response.ok) {
        const data = await response.json();
        setGlobalHighScore(data.highestScore || 0);
      }
    } catch (error) {
      console.error("Failed to fetch global high score:", error);
    }
  };

  const submitScoreToDatabase = async (score: number) => {
    try {
      const response = await fetch("/api/leaderboard", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ score }),
      });
      if (response.ok) {
        // Refresh global high score
        fetchGlobalHighScore();
      }
    } catch (error) {
      console.error("Failed to submit score:", error);
    }
  };

  const getEmptyCells = () => {
    const results: [number, number][] = [];

    for (let x = 0; x < gameState.gridSize; x++) {
      for (let y = 0; y < gameState.gridSize; y++) {
        if (isNil(gameState.board[y][x])) {
          results.push([x, y]);
        }
      }
    }
    return results;
  };

  const appendRandomTile = () => {
    const emptyCells = getEmptyCells();
    if (emptyCells.length > 0) {
      const cellIndex = Math.floor(Math.random() * emptyCells.length);
      const newTile = {
        position: emptyCells[cellIndex],
        value: 2,
      };
      dispatch({ type: "create_tile", tile: newTile });
    }
  };

  const getTiles = () => {
    return gameState.tilesByIds.map((tileId) => gameState.tiles[tileId]);
  };

  const moveTiles = useCallback(
    throttle(
      (type: MoveDirection) => dispatch({ type }),
      mergeAnimationDuration * 1.05,
      { trailing: false }
    ),
    [dispatch]
  );

  const startGame = useCallback(() => {
    dispatch({ type: "reset_game" });
  }, []);

  const checkGameState = () => {
    const isWon =
      Object.values(gameState.tiles).filter((t) => t.value === gameWinTileValue)
        .length > 0;

    if (isWon) {
      dispatch({ type: "update_status", status: "won" });
      return;
    }

    const { tiles, board } = gameState;

    const maxIndex = gameState.gridSize - 1;
    for (let x = 0; x < maxIndex; x += 1) {
      for (let y = 0; y < maxIndex; y += 1) {
        if (
          isNil(gameState.board[x][y]) ||
          isNil(gameState.board[x + 1][y]) ||
          isNil(gameState.board[x][y + 1])
        ) {
          return;
        }

        if (tiles[board[x][y]].value === tiles[board[x + 1][y]].value) {
          return;
        }

        if (tiles[board[x][y]].value === tiles[board[x][y + 1]].value) {
          return;
        }
      }
    }

    dispatch({ type: "update_status", status: "lost" });
  };

  const setGridSize = (size: number) => {
    dispatch({ type: "set_grid_size", gridSize: size });
  };

  // Initialize game with two random tiles when board is empty
  useEffect(() => {
    if (!isInitialized) return;

    const totalTiles = Object.keys(gameState.tiles).length;
    if (totalTiles === 0 && gameState.status === "ongoing") {
      // Add initial tiles
      const timer1 = setTimeout(() => {
        appendRandomTile();
        const timer2 = setTimeout(() => {
          appendRandomTile();
        }, 100);
        return () => clearTimeout(timer2);
      }, 100);
      return () => clearTimeout(timer1);
    }
  }, [gameState.tiles, gameState.status, isInitialized]);

  useEffect(() => {
    if (gameState.hasChanged) {
      setTimeout(() => {
        dispatch({ type: "clean_up" });
        appendRandomTile();
      }, mergeAnimationDuration);
    }
  }, [gameState.hasChanged]);

  useEffect(() => {
    if (!gameState.hasChanged) {
      checkGameState();
    }
  }, [gameState.hasChanged]);

  return (
    <GameContext.Provider
      value={{
        score: gameState.score,
        highestScore: gameState.highestScore,
        globalHighScore,
        gridSize: gameState.gridSize,
        status: gameState.status,
        isInitialized,
        getTiles,
        moveTiles,
        startGame,
        setGridSize,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
