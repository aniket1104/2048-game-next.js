/**
 * Game Layout
 */
export const tileCountPerDimension = 4; // Default grid size

export const tileSizeMobile = 64; // px (8 * 8px)
export const tileSizeDesktop = 100; // px (12.5 * 8px)

export const tileGapMobile = 8; // px (1 * 8px)
export const tileGapDesktop = 16; // px (2 * 8px)

// Calculate container size based on grid size
export const getContainerSize = (gridSize: number, isMobile: boolean) => {
  const tileSize = isMobile ? tileSizeMobile : tileSizeDesktop;
  const gap = isMobile ? tileGapMobile : tileGapDesktop;
  const padding = isMobile ? 8 : 16;
  return gridSize * tileSize + (gridSize - 1) * gap + padding * 2;
};

/**
 * Animations
 */
export const mergeAnimationDuration = 100; // ms

export const moveAnimationDuration = 200; // ms

/**
 * Game setup
 */
export const gameWinTileValue = 2048;
