// Conventional grids: 1, 2×1, 2×2, then 3 columns; shrink column count
// only when the available width cannot accommodate readable tiles.
export function calculateLayout(count, width, height, gap = 10, header = 40, minTile = 358) {
  if (!count) return { columns: 1, tileWidth: 0, gridWidth: 0 };
  width = Math.max(1, width); height = Math.max(1, height);
  const preferred = count === 1 ? 1 : count <= 4 ? 2 : 3;
  // 356px video width + 2px card borders guarantees at least 200px video height.
  // Twitch requires 400 × 300; callers use 536px for a 16:9 frame.
  width = Math.max(minTile, width);
  const columns = Math.min(preferred, Math.max(1, Math.floor((width + gap) / (minTile + gap))));
  const rows = Math.ceil(count / columns);
  const byWidth = (width - gap * (columns - 1)) / columns;
  const byHeight = ((height - gap * (rows - 1)) / rows - header) * 16 / 9;
  // Allow vertical scrolling rather than shrinking below a usable size.
  const tileWidth = Math.floor(Math.min(byWidth, Math.max(minTile, byHeight)));
  return { columns, tileWidth, gridWidth: columns * tileWidth + (columns - 1) * gap };
}
