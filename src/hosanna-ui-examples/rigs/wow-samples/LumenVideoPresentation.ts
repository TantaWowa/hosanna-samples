import {
  ISGNNode,
  ISGNVideo,
} from '@hs-src/hosanna-bridge-targets/common/sg-api';

export interface LumenVideoFrame {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LumenVideoOrigin {
  parent: ISGNNode;
  childIndex: number;
  translation: [number, number];
  scale: [number, number];
  scaleRotateCenter: [number, number];
  rotation: number;
  width: number;
  height: number;
  opacity: number;
  visible: boolean;
  mute: boolean;
  frame: LumenVideoFrame;
}

interface LumenTransformNode extends ISGNNode {
  translation?: [number, number];
  scale?: [number, number];
  scaleRotateCenter?: [number, number];
}

/**
 * Captures everything required to put the live player back into its exact
 * fragment position. Content, control and playback position are intentionally
 * absent: presentation must never replace or restart the player.
 */
export function captureLumenVideoOrigin(
  video: ISGNVideo,
  presentationSpace?: ISGNNode
): LumenVideoOrigin | undefined {
  const parent = video.getParent();
  if (!parent) {
    return undefined;
  }

  return {
    parent,
    childIndex: findChildIndex(parent, video),
    translation: copyPair(video.translation, [0, 0]),
    scale: copyPair(video.scale, [1, 1]),
    scaleRotateCenter: copyPair(video.scaleRotateCenter, [0, 0]),
    rotation: video.rotation ?? 0,
    width: video.width,
    height: video.height,
    opacity: video.opacity ?? 1,
    visible: video.visible,
    mute: video.mute,
    frame: presentationSpace
      ? getLumenVideoFrameRelativeTo(video, presentationSpace)
      : getLumenVideoFrameInScene(video),
  };
}

/**
 * Move the same player node into a logical presentation stage without changing
 * visibility. A player waiting for its first frame must remain behind artwork.
 */
export function moveLumenVideoToStage(
  video: ISGNVideo,
  stage: ISGNNode,
  width: number,
  height: number
): void {
  stage.appendChild(video);
  video.translation = [0, 0];
  video.scale = [1, 1];
  video.scaleRotateCenter = [0, 0];
  video.rotation = 0;
  video.width = width;
  video.height = height;
  video.opacity = 1;
}

/**
 * Restores the exact fragment z-order and geometry without writing content or
 * control. Callers decide visibility from the current playback state so a
 * player selected during its prebuffer dwell cannot expose a blank frame.
 */
export function restoreLumenVideoToOrigin(
  video: ISGNVideo,
  origin: LumenVideoOrigin,
  visible: boolean = origin.visible
): void {
  const insertionIndex = Math.max(
    0,
    Math.min(origin.childIndex, origin.parent.getChildCount())
  );
  origin.parent.insertChild(video, insertionIndex);
  video.translation = copyPair(origin.translation, [0, 0]);
  video.scale = copyPair(origin.scale, [1, 1]);
  video.scaleRotateCenter = copyPair(origin.scaleRotateCenter, [0, 0]);
  video.rotation = origin.rotation;
  video.width = origin.width;
  video.height = origin.height;
  video.opacity = origin.opacity;
  video.visible = visible;
  video.mute = origin.mute;
}

/**
 * roku-simulator logical frame calculation. Native SceneGraph fallbacks do not
 * currently implement sceneBoundingRect(), so walk translations and scales
 * instead. Lumen cells do not rotate their video ancestors.
 */
export function getLumenVideoFrameInScene(video: ISGNVideo): LumenVideoFrame {
  const topLeft = getPointInScene(video, [0, 0]);
  const bottomRight = getPointInScene(video, [video.width, video.height]);

  return frameFromCorners(topLeft, bottomRight);
}

/**
 * Returns the video bounds in a presentation container's local coordinates.
 * This prevents a translated/scaled screen ancestor from being applied twice
 * when the opening and closing animations run inside that container.
 */
export function getLumenVideoFrameRelativeTo(
  video: ISGNVideo,
  presentationSpace: ISGNNode
): LumenVideoFrame {
  const sceneTopLeft = getPointInScene(video, [0, 0]);
  const sceneBottomRight = getPointInScene(video, [video.width, video.height]);
  const spaceOrigin = getPointInScene(presentationSpace, [0, 0]);
  const spaceUnitX = getPointInScene(presentationSpace, [1, 0]);
  const spaceUnitY = getPointInScene(presentationSpace, [0, 1]);
  const scaleX = spaceUnitX[0] - spaceOrigin[0];
  const scaleY = spaceUnitY[1] - spaceOrigin[1];

  // Lumen does not rotate these ancestors. A zero scale cannot be inverted,
  // so retain scene coordinates as a safe, visible fallback.
  if (scaleX === 0 || scaleY === 0) {
    return frameFromCorners(sceneTopLeft, sceneBottomRight);
  }

  return frameFromCorners(
    [
      (sceneTopLeft[0] - spaceOrigin[0]) / scaleX,
      (sceneTopLeft[1] - spaceOrigin[1]) / scaleY,
    ],
    [
      (sceneBottomRight[0] - spaceOrigin[0]) / scaleX,
      (sceneBottomRight[1] - spaceOrigin[1]) / scaleY,
    ]
  );
}

function getPointInScene(
  node: ISGNNode,
  point: [number, number]
): [number, number] {
  let result: [number, number] = [point[0], point[1]];
  let current: ISGNNode | undefined = node;
  let depth = 0;

  while (current && depth < 64) {
    result = applyTranslationAndScale(result, current as LumenTransformNode);
    current = current.getParent();
    depth++;
  }

  return result;
}

function frameFromCorners(
  topLeft: [number, number],
  bottomRight: [number, number]
): LumenVideoFrame {
  const minX = Math.min(topLeft[0], bottomRight[0]);
  const minY = Math.min(topLeft[1], bottomRight[1]);
  return {
    x: minX,
    y: minY,
    width: Math.abs(bottomRight[0] - topLeft[0]),
    height: Math.abs(bottomRight[1] - topLeft[1]),
  };
}

function applyTranslationAndScale(
  point: [number, number],
  node: LumenTransformNode
): [number, number] {
  const translation = copyPair(node.translation, [0, 0]);
  const scale = copyPair(node.scale, [1, 1]);
  const center = copyPair(node.scaleRotateCenter, [0, 0]);
  return [
    translation[0] + center[0] + (point[0] - center[0]) * scale[0],
    translation[1] + center[1] + (point[1] - center[1]) * scale[1],
  ];
}

function findChildIndex(parent: ISGNNode, child: ISGNNode): number {
  for (let index = 0; index < parent.getChildCount(); index++) {
    const candidate = parent.getChild(index) as ISGNNode | undefined;
    if (candidate && child.isSameNode(candidate)) {
      return index;
    }
  }
  return parent.getChildCount();
}

function copyPair(
  value: [number, number] | undefined,
  fallback: [number, number]
): [number, number] {
  return value ? [value[0], value[1]] : [fallback[0], fallback[1]];
}
