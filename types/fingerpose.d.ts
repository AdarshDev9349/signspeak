declare module 'fingerpose' {
  export class GestureEstimator {
    constructor(gestures: GestureDescription[]);
    estimate(
      landmarks: number[][],
      minScore: number
    ): { gestures: Array<{ name: string; score: number }> };
  }

  export class GestureDescription {
    constructor(name: string);
    addCurl(finger: number, curl: number, weight?: number): void;
    addDirection(finger: number, direction: number, weight?: number): void;
  }

  export const Finger: {
    Thumb:  number;
    Index:  number;
    Middle: number;
    Ring:   number;
    Pinky:  number;
  };

  export const FingerCurl: {
    NoCurl:   number;
    HalfCurl: number;
    FullCurl: number;
  };

  export const FingerDirection: {
    VerticalUp:    number;
    VerticalDown:  number;
    HorizontalLeft:  number;
    HorizontalRight: number;
    DiagonalUpRight:   number;
    DiagonalUpLeft:    number;
    DiagonalDownRight: number;
    DiagonalDownLeft:  number;
  };

  /** Pre-built ASL gesture descriptions keyed by letter */
  export const Gestures: Record<string, GestureDescription>;
}
