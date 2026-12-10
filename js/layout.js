// Keep provider minimum viewport sizes and allow scrolling when necessary.
export function calculateLayout(count, width, height, gap = 10, header = 40, minTile = 358, requestedColumns = 0) {
  if (!count) return { columns: 1, tileWidth: 0, gridWidth: 0 };
  width = Math.max(1, width); height = Math.max(1, height);
  const automatic = count === 1 ? 1 : count <= 4 ? 2 : 3;
  const preferred = Math.min(count, [2, 3, 4].includes(requestedColumns) ? requestedColumns : automatic);
  width = Math.max(minTile, width);
  const columns = Math.min(preferred, Math.max(1, Math.floor((width + gap) / (minTile + gap))));
  const rows = Math.ceil(count / columns);
  const byWidth = (width - gap * (columns - 1)) / columns;
  const byHeight = ((height - gap * (rows - 1)) / rows - header) * 16 / 9;
  const tileWidth = Math.floor(Math.min(byWidth, Math.max(minTile, byHeight)));
  return { columns, tileWidth, gridWidth: columns * tileWidth + (columns - 1) * gap };
}

// Small/medium reserve space for other viewpoints when the viewport permits it.
// Large prioritizes the main viewpoint; other players remain mounted below it.
export function calculateMainLayout({count,width,height,header,minTile,minVideoHeight,chat,size='medium',columns=0,gap=10}) {
  const available = Math.max(width,minTile), h = Math.max(1,height);
  const sideBySide = chat && available >= minTile + 300 + gap;
  const minRow = header + minVideoHeight;
  const minimumMain = Math.max(minRow, chat ? 300 : 0);
  const ratio = size==='small' ? .38 : size==='large' ? 1 : .58;
  let budget = h * ratio;
  if (count>1 && size!=='large') budget = Math.min(budget, h - minRow - gap);
  budget = Math.max(minimumMain,budget);
  const mainWidth = Math.floor(Math.min(sideBySide?available-300-gap:available, Math.max(minTile,(budget-header)*16/9+2)));
  const mainHeight = Math.max((mainWidth-2)*9/16,minVideoHeight)+header;
  const chatHeight = sideBySide ? Math.max(300,mainHeight) : 320;
  const topHeight = chat ? (sideBySide?Math.max(mainHeight,chatHeight):mainHeight+gap+chatHeight) : mainHeight;
  const remaining = Math.max(minRow,h-topHeight-gap);
  // Don't let a single secondary tile grow larger than the main tile.
  const otherHeader = header;
  const others = calculateLayout(Math.max(0,count-1),available,Math.min(remaining,Math.max(minRow,header+(mainWidth*.76-2)*9/16)),gap,otherHeader,minTile,columns);
  // Flex layout uses the full row width; enforce the selected number of columns
  // by a width cap on the row, not by making the tiles smaller than provider minima.
  return {available,mainWidth,mainHeight,chatWidth:sideBySide?300:available,chatHeight,topHeight,others};
}
