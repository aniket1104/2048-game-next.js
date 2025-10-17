import { useContext } from "react";
import { GameContext } from "@/context/game-context";
import styles from "@/styles/grid-size-selector.module.css";

export default function GridSizeSelector() {
  const { gridSize, setGridSize } = useContext(GameContext);

  const handleChange = (size: number) => {
    setGridSize(size);
    // localStorage is now handled in the context
  };

  return (
    <div className={styles.container}>
      <label className={styles.label}>Grid Size:</label>
      <div className={styles.buttons}>
        {[3, 4, 5, 6].map((size) => (
          <button
            key={size}
            className={`${styles.button} ${
              gridSize === size ? styles.active : ""
            }`}
            onClick={() => handleChange(size)}
          >
            {size}×{size}
          </button>
        ))}
      </div>
    </div>
  );
}
