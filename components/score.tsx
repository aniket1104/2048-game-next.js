import { GameContext } from "@/context/game-context";
import styles from "@/styles/score.module.css";
import { useContext } from "react";

export default function Score() {
  const { score, highestScore, globalHighScore } = useContext(GameContext);

  return (
    <div className={styles.scoreContainer}>
      <div className={styles.score}>
        Score
        <div>{score}</div>
      </div>
      <div className={styles.score}>
        Best
        <div>{highestScore}</div>
      </div>
      <div className={styles.score}>
        Global Best
        <div>{globalHighScore}</div>
      </div>
    </div>
  );
}
