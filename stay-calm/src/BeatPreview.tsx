import { CSSProperties, useEffect, useRef, useState } from "react";
import { BeatWave, getBeatDimensions } from "./Beat";

interface PreviewProps {
  type: string;
  animationSpeed: number;
  customSize: number;
}

export default function BeatPreview({ type, animationSpeed, customSize }: PreviewProps) {
  const laneRef = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState({ width: window.innerWidth, lane: 0 });

  useEffect(() => {
    const measure = () => setScreen({ width: window.innerWidth, lane: laneRef.current?.offsetWidth ?? 0 });
    const observer = new ResizeObserver(measure);
    if (laneRef.current) observer.observe(laneRef.current);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const width = parseInt(getBeatDimensions(type, customSize).width, 10);
  // In the game a beat covers the screen width plus its own width in `animationSpeed` seconds.
  // Keep the same pixels per second over the shorter preview lane.
  const duration = (animationSpeed * (screen.lane + width)) / (screen.width + width);

  return (
    <div className="preview">
      <h3>Preview:</h3>
      <div className="previewLane" ref={laneRef}>
        <div className="previewLine"></div>
        <div className="previewMarker"></div>
        {screen.lane > 0 && (
          <div
            key={`${type}-${animationSpeed}-${width}`}
            className="previewBeat"
            style={{ width, animation: `previewTravel ${duration}s linear infinite`, "--lane-width": `${screen.lane}px` } as CSSProperties}
          >
            <BeatWave width={width} />
          </div>
        )}
      </div>
    </div>
  );
}
