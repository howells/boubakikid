export type PhysicsMode = "magnetic" | "scatter" | "gravity";

export interface Particle {
  baseX: number;
  baseY: number;
  char: string;
  kind: "spiky" | "id" | "label" | "github";
  vx: number;
  vy: number;
  x: number;
  y: number;
}

// All the angular/spiky characters: the excluded set plus other sharp-looking glyphs
const SPIKY_POOL = "KVWXZkvwxzAMNYTLFEHIJPR<>^*/\\|!#%&+741";
const LABEL = "boubakikid";

export const getResponsiveConfig = (width: number) => {
  if (width < 500) {
    return { charSize: 18, idLength: 10, spacing: 26 };
  }

  if (width < 800) {
    return { charSize: 22, idLength: 10, spacing: 32 };
  }

  return { charSize: 28, idLength: 12, spacing: 38 };
};

export const createGrid = (
  width: number,
  height: number,
  idChars: string,
  spacing: number
): Particle[] => {
  const particles: Particle[] = [];
  const cols = Math.ceil(width / spacing) + 2;
  const rows = Math.ceil(height / spacing) + 2;
  const offsetX = (width - (cols - 1) * spacing) / 2;
  // Shift grid up by half a row so the midpoint between ID row and label row is viewport center
  const offsetY = (height - (rows - 1) * spacing) / 2 - spacing / 2;

  // Center row for ID, row below for "boubakikid" label
  const centerRow = Math.floor(rows / 2);
  const labelRow = centerRow + 1;

  const idLen = idChars.length;
  const centerCol = Math.floor(cols / 2);
  const idStartCol = centerCol - Math.floor(idLen / 2);

  // On desktop (12-char ID), align label start with ID start.
  // On mobile (shorter ID), center label independently so it doesn't pull left.
  const labelStartCol =
    idLen >= LABEL.length
      ? idStartCol
      : centerCol - Math.floor(LABEL.length / 2);

  // GitHub icon: beside label on desktop, below (aligned with b) on mobile
  const isMobile = spacing < 38;
  const githubRow = isMobile ? labelRow + 1 : labelRow;
  const githubCol = isMobile ? labelStartCol : labelStartCol + LABEL.length + 1;

  const glyphAt = (
    row: number,
    col: number
  ): Pick<Particle, "char" | "kind"> => {
    if (row === centerRow && col >= idStartCol && col < idStartCol + idLen) {
      return { char: idChars[col - idStartCol], kind: "id" };
    }

    if (
      row === labelRow &&
      col >= labelStartCol &&
      col < labelStartCol + LABEL.length
    ) {
      return { char: LABEL[col - labelStartCol], kind: "label" };
    }

    if (row === githubRow && col === githubCol) {
      return { char: "", kind: "github" };
    }

    return {
      char: SPIKY_POOL[Math.floor(Math.random() * SPIKY_POOL.length)],
      kind: "spiky",
    };
  };

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = offsetX + col * spacing;
      const y = offsetY + row * spacing;

      particles.push({
        ...glyphAt(row, col),
        baseX: x,
        baseY: y,
        vx: 0,
        vy: 0,
        x,
        y,
      });
    }
  }

  return particles;
};

export const applyPhysics = (
  particles: Particle[],
  mouseX: number,
  mouseY: number,
  mode: PhysicsMode
) => {
  const radius = 160;
  const radiusSq = radius * radius;

  for (const p of particles) {
    // ID and github chars don't move — they stay anchored
    if (p.kind === "id" || p.kind === "github") {
      p.x = p.baseX;
      p.y = p.baseY;
      continue;
    }

    const dx = p.x - mouseX;
    const dy = p.y - mouseY;
    const distSq = dx * dx + dy * dy;

    if (distSq < radiusSq && distSq > 1) {
      const dist = Math.sqrt(distSq);
      const nx = dx / dist;
      const ny = dy / dist;
      const force = 1 - dist / radius;

      switch (mode) {
        case "magnetic": {
          const strength = force * 6;

          p.vx += nx * strength;
          p.vy += ny * strength;
          break;
        }

        case "scatter": {
          const strength = force * force * 20;

          p.vx += nx * strength;
          p.vy += ny * strength;
          break;
        }

        case "gravity": {
          const tangentX = -ny;
          const tangentY = nx;
          const repel = force * 5;
          const tangent = force * 3.5;

          p.vx += nx * repel + tangentX * tangent;
          p.vy += ny * repel + tangentY * tangent;
          break;
        }
      }
    }

    // Spring back to base position
    const homeX = p.baseX - p.x;
    const homeY = p.baseY - p.y;
    const springStrength = mode === "scatter" ? 0.01 : 0.03;

    p.vx += homeX * springStrength;
    p.vy += homeY * springStrength;

    // Damping
    const damping = mode === "scatter" ? 0.92 : 0.88;

    p.vx *= damping;
    p.vy *= damping;

    p.x += p.vx;
    p.y += p.vy;
  }
};
