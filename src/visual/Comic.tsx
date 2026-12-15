import type { Scenario } from "../model/types";
import { Character } from "./Character";
import { SCENE_NAME, SceneBackdrop } from "./Scene";

export function Comic({ scenario, index }: { scenario: Scenario; index: number }) {
  const frame = scenario.frames[Math.min(index, scenario.frames.length - 1)];
  if (!frame) return null;
  return (
    <figure className="comic">
      <div className="comic-art">
        <svg className="back" viewBox="0 0 360 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <SceneBackdrop scene={scenario.scene} />
        </svg>
        <div className="cast">
          <Character actor={frame.actor} emotion={frame.emotion} height={210} scene={scenario.scene} />
          {frame.partner && frame.partnerEmotion && (
            <Character actor={frame.partner} emotion={frame.partnerEmotion} height={190} scene={scenario.scene} />
          )}
        </div>
      </div>
      {frame.speech && <div className="bubble">{frame.speech}</div>}
      <figcaption className="caption">{frame.caption}</figcaption>
      <div className="dots" aria-hidden="true">
        {scenario.frames.map((_, i) => (
          <i key={i} className={i === index ? "on" : ""} />
        ))}
      </div>
      <p className="sr">{SCENE_NAME[scenario.scene]}</p>
    </figure>
  );
}
