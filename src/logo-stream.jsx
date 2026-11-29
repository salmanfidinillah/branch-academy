import React, { useEffect, useRef } from 'react';
import { TerminalSquare } from 'lucide-react';

export function HeroLogoStream({ yFraction = 0.955 }) {
  const flowRef = useRef(null);
  const tilesRef = useRef([]);

  useEffect(() => {
    const flow = flowRef.current;
    if (!flow) return;

    let frame;
    let previousTime = 0;
    let distance = 0;
    let samples = [];
    let pathLength = 0;
    let tileSize = 60;
    const speed = 82;
    const streamCount = tilesRef.current.length;
    let visibleIndices = [];

    const point = (p0, p1, p2, p3, t) => {
      const u = 1 - t;
      return {
        x: u ** 3 * p0.x + 3 * u ** 2 * t * p1.x + 3 * u * t ** 2 * p2.x + t ** 3 * p3.x,
        y: u ** 3 * p0.y + 3 * u ** 2 * t * p1.y + 3 * u * t ** 2 * p2.y + t ** 3 * p3.y,
      };
    };

    const buildPath = () => {
      const { width, height } = flow.getBoundingClientRect();
      tileSize = tilesRef.current[0]?.getBoundingClientRect().width || 60;
      const visibleCount =
        width <= 680 ? Math.max(5, Math.floor((width + tileSize) / (tileSize + 12))) : streamCount;
      visibleIndices = Array.from({ length: visibleCount }, (_, index) =>
        Math.floor((index * streamCount) / visibleCount),
      );
      const left = -tileSize;
      const right = width + tileSize;
      const y = (fraction) => tileSize / 2 + (height - tileSize) * fraction;
      const pathY = y(yFraction);
      const p0 = { x: left, y: pathY };
      const segments = [
        [p0, { x: width / 3, y: pathY }, { x: (width * 2) / 3, y: pathY }, { x: right, y: pathY }],
      ];
      const points = [];
      for (const segment of segments) {
        for (let step = 0; step <= 60; step += 1) {
          if (points.length && step === 0) continue;
          points.push(point(...segment, step / 60));
        }
      }
      samples = [0];
      for (let i = 1; i < points.length; i += 1) {
        samples.push(
          samples[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y),
        );
      }
      pathLength = samples.at(-1) || 1;
      flow._logoPoints = points;
    };

    const pointAtDistance = (target) => {
      let low = 0;
      let high = samples.length - 1;
      while (low < high) {
        const mid = (low + high) >> 1;
        if (samples[mid] < target) low = mid + 1;
        else high = mid;
      }
      const index = Math.max(1, low);
      const before = samples[index - 1];
      const span = samples[index] - before || 1;
      const ratio = (target - before) / span;
      const a = flow._logoPoints[index - 1];
      const b = flow._logoPoints[index];
      return { x: a.x + (b.x - a.x) * ratio, y: a.y + (b.y - a.y) * ratio };
    };

    const resizeObserver = new ResizeObserver(buildPath);
    resizeObserver.observe(flow);
    buildPath();

    const animate = (time) => {
      if (previousTime) distance = (distance + ((time - previousTime) / 1000) * speed) % pathLength;
      previousTime = time;
      const spacing = pathLength / visibleIndices.length;
      tilesRef.current.forEach((tile) => {
        if (tile) tile.style.opacity = '0';
      });
      visibleIndices.forEach((tileIndex, index) => {
        const tile = tilesRef.current[tileIndex];
        if (!tile) return;
        const position = pointAtDistance((distance + index * spacing) % pathLength);
        const edgeFade = Math.min(
          1,
          (position.x + tileSize) / (tileSize * 2),
          (flow.clientWidth + tileSize - position.x) / (tileSize * 2),
        );
        tile.style.transform = `translate3d(${position.x - tileSize / 2}px, ${position.y - tileSize / 2}px, 0)`;
        tile.style.opacity = String(Math.max(0, Math.min(1, edgeFade)));
      });
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
    };
  }, [yFraction]);

  const logos = [
    ['git', <img src="/logos/git-transparent.webp" alt="" />],
    ['github', <img src="/logos/github-transparent.webp" alt="" />],
    ['terminal', <TerminalSquare size={34} strokeWidth={2.1} />],
    ['copilot', <img src="/logos/copilot-transparent.webp" alt="" />],
    ['vscode', <img src="/logos/vscode.svg" alt="" />],
  ];

  return (
    <div className="hero-logo-flow" ref={flowRef} aria-hidden="true">
      {Array.from({ length: 20 }, (_, index) => {
        const [name, logo] = logos[index % logos.length];
        return (
          <span
            className={`hero-logo-tile hero-logo-${name}`}
            key={`${name}-${index}`}
            ref={(element) => {
              tilesRef.current[index] = element;
            }}
          >
            {logo}
          </span>
        );
      })}
    </div>
  );
}
