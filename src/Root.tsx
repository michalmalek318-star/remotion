import React from 'react';
import {Composition} from 'remotion';
import {Zaplon, ZAPLON_FRAMES} from './Zaplon';
import {HandlowiecReel, TOTAL_FRAMES} from './HandlowiecReel';
import {EngineShort, ENGINE_FRAMES} from './EngineShort';

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="Zaplon" component={Zaplon} durationInFrames={ZAPLON_FRAMES} fps={30} width={1080} height={1920} />
  <Composition
    id="EngineShort"
    component={EngineShort}
    durationInFrames={ENGINE_FRAMES}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{shotsAvailable: false}}
  />
  <Composition
    id="HandlowiecReel"
    component={HandlowiecReel}
    durationInFrames={TOTAL_FRAMES}
    fps={30}
    width={1080}
    height={1920}
  />
  </>
);
