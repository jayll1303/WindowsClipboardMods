import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SearchDemo} from './SearchDemo';
import {useSceneFade} from './Text';

export const SearchScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const opacity = useSceneFade(6);
  return (
    <AbsoluteFill style={{opacity}}>
      <SearchDemo seconds={frame / fps} portrait={height > width} />
    </AbsoluteFill>
  );
};
