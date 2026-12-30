import { ImageResponse } from "next/og";

export const runtime = "edge";

const SPIKY_POOL = "KVWXZkvwxzAMNYTLFEHIJPR<>^*/\\|!#%&+741";
const LABEL = "boubakikid";

const WIDTH = 1200;
const HEIGHT = 630;
const CHAR_SIZE = 22;
const SPACING = 32;

const seededRandom = (seed: number) => {
  const x = Math.sin(seed) * 10_000;

  return x - Math.floor(x);
};

const loadGeistMono = async () => {
  const css = await fetch(
    "https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400&display=swap",
    { next: { revalidate: 86_400 } }
  );

  if (!css.ok) {
    return null;
  }

  const fontUrl = /src:\s*url\((?<url>[^)]+)\)\s*format\('truetype'\)/u.exec(
    await css.text()
  )?.groups?.url;

  if (fontUrl === undefined) {
    return null;
  }

  const font = await fetch(fontUrl, { next: { revalidate: 86_400 } });

  if (!font.ok) {
    throw new Error(`Geist Mono failed to load: ${font.status}`);
  }

  return await font.arrayBuffer();
};

export const GET = async () => {
  const font = await loadGeistMono();

  const cols = Math.floor(WIDTH / SPACING);
  const rows = Math.floor(HEIGHT / SPACING);
  const offsetX = (WIDTH - (cols - 1) * SPACING) / 2;
  const offsetY = (HEIGHT - (rows - 1) * SPACING) / 2;

  const centerRow = Math.floor(rows / 2);
  const centerCol = Math.floor(cols / 2);
  const labelStartCol = centerCol - Math.floor(LABEL.length / 2);

  const chars: { char: string; x: number; y: number; isLabel: boolean }[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = offsetX + col * SPACING;
      const y = offsetY + row * SPACING;

      const isLabelCell =
        row === centerRow &&
        col >= labelStartCol &&
        col < labelStartCol + LABEL.length;

      if (isLabelCell) {
        chars.push({
          char: LABEL[col - labelStartCol],
          x,
          y,
          isLabel: true,
        });
      } else {
        const seed = row * cols + col + 42;
        const charIndex = Math.floor(seededRandom(seed) * SPIKY_POOL.length);
        chars.push({
          char: SPIKY_POOL[charIndex],
          x,
          y,
          isLabel: false,
        });
      }
    }
  }

  const options: ConstructorParameters<typeof ImageResponse>[1] = {
    height: HEIGHT,
    width: WIDTH,
  };

  if (font) {
    options.fonts = [
      { data: font, name: "Geist Mono", style: "normal", weight: 400 },
    ];
  }

  return new ImageResponse(
    <div
      style={{
        width: WIDTH,
        height: HEIGHT,
        background: "#fafafa",
        display: "flex",
        position: "relative",
        fontFamily: '"Geist Mono", monospace',
      }}
    >
      {chars.map((c) => (
        <div
          key={`${c.x}-${c.y}-${c.char}`}
          style={{
            position: "absolute",
            left: c.x,
            top: c.y,
            fontSize: CHAR_SIZE,
            color: c.isLabel ? "#0a0a0a" : "#c8c8c8",
            transform: "translate(-50%, -50%)",
            fontFamily: '"Geist Mono", monospace',
          }}
        >
          {c.char}
        </div>
      ))}
    </div>,
    options
  );
};
