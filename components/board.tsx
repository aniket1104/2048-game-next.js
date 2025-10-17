import { useCallback, useContext, useEffect, useRef } from "react";
import { useMediaQuery } from "react-responsive";
import { Tile as TileModel } from "@/models/tile";
import styles from "@/styles/board.module.css";
import Tile from "./tile";
import { GameContext } from "@/context/game-context";
import MobileSwiper, { SwipeInput } from "./mobile-swiper";
import Splash from "./splash";
import Loader from "./loader";
import { getContainerSize } from "@/constants";

export default function Board() {
  const { getTiles, moveTiles, startGame, status, gridSize, isInitialized } =
    useContext(GameContext);
  const initialized = useRef(false);
  const prevGridSize = useRef(gridSize);
  const isWideScreen = useMediaQuery({ minWidth: 512 });

  const boardSize = getContainerSize(gridSize, !isWideScreen);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // disables page scrolling with keyboard arrows
      e.preventDefault();

      switch (e.code) {
        case "ArrowUp":
          moveTiles("move_up");
          break;
        case "ArrowDown":
          moveTiles("move_down");
          break;
        case "ArrowLeft":
          moveTiles("move_left");
          break;
        case "ArrowRight":
          moveTiles("move_right");
          break;
      }
    },
    [moveTiles]
  );

  const handleSwipe = useCallback(
    ({ deltaX, deltaY }: SwipeInput) => {
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX > 0) {
          moveTiles("move_right");
        } else {
          moveTiles("move_left");
        }
      } else {
        if (deltaY > 0) {
          moveTiles("move_down");
        } else {
          moveTiles("move_up");
        }
      }
    },
    [moveTiles]
  );

  const renderGrid = () => {
    const cells: JSX.Element[] = [];
    const totalCellsCount = gridSize * gridSize;

    for (let index = 0; index < totalCellsCount; index += 1) {
      cells.push(<div className={styles.cell} key={index} />);
    }

    return cells;
  };

  const renderTiles = () => {
    return getTiles().map((tile: TileModel) => (
      <Tile key={`${tile.id}`} {...tile} />
    ));
  };

  useEffect(() => {
    if (initialized.current === false) {
      startGame();
      initialized.current = true;
    }
  }, [startGame]);

  // Reset game when grid size changes
  useEffect(() => {
    if (prevGridSize.current !== gridSize && initialized.current) {
      startGame();
      prevGridSize.current = gridSize;
    }
  }, [gridSize, startGame]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);

  // Show loader while initializing (after all hooks)
  if (!isInitialized) {
    return <Loader />;
  }

  return (
    <MobileSwiper onSwipe={handleSwipe}>
      <div
        className={styles.board}
        style={
          {
            width: `${boardSize}px`,
            height: `${boardSize}px`,
            "--grid-size": gridSize,
          } as React.CSSProperties
        }
      >
        {status === "won" && <Splash heading="You won!" type="won" />}
        {status === "lost" && <Splash heading="You lost!" />}
        <div className={styles.tiles}>{renderTiles()}</div>
        <div className={styles.grid}>{renderGrid()}</div>
      </div>
    </MobileSwiper>
  );
}
