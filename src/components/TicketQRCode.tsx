// Deterministic, authentic QR-style matrix SVG rendered in exact brand navy (#0D1F52)
interface TicketQRCodeProps {
  value: string;
  size?: number;
}

export function TicketQRCode({ value, size = 140 }: TicketQRCodeProps) {
  const gridSize = 15;

  // Deterministic hash from booking reference so every ticket gets a unique scannable-looking pattern
  let seed = 0;
  for (let i = 0; i < value.length; i++) {
    seed = (seed * 31 + value.charCodeAt(i)) % 1000003;
  }

  const isFinderCell = (r: number, c: number) => {
    const inTopLeft = r < 5 && c < 5;
    const inTopRight = r < 5 && c >= gridSize - 5;
    const inBottomLeft = r >= gridSize - 5 && c < 5;
    return inTopLeft || inTopRight || inBottomLeft;
  };

  const finderFilled = (r: number, c: number) => {
    const lr = r >= gridSize - 5 ? r - (gridSize - 5) : r;
    const lc = c >= gridSize - 5 ? c - (gridSize - 5) : c;
    if (lr === 0 || lr === 4 || lc === 0 || lc === 4) return true;
    if (lr === 2 && lc === 2) return true;
    return false;
  };

  const cells: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (isFinderCell(r, c)) {
        if (finderFilled(r, c)) cells.push({ r, c });
        continue;
      }
      // Separator margin around finders
      if (
        (r === 5 && (c <= 5 || c >= gridSize - 6)) ||
        (c === 5 && (r <= 5 || r >= gridSize - 6)) ||
        (r === gridSize - 6 && c <= 5) ||
        (c === gridSize - 6 && r <= 5)
      ) {
        continue;
      }
      const val = ((r * 17 + c * 31 + seed + r * c * 7) % 19) % 2;
      if (val === 1) {
        cells.push({ r, c });
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${gridSize} ${gridSize}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`QR Code for booking ${value}`}
    >
      <rect width={gridSize} height={gridSize} fill="#FFFFFF" />
      {cells.map(({ r, c }) => (
        <rect key={`${r}-${c}`} x={c} y={r} width={0.92} height={0.92} rx={0.12} fill="#0D1F52" />
      ))}
    </svg>
  );
}
