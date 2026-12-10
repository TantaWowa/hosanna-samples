import { describe, expect, it } from 'vitest';
import type {
  ISGNNode,
  ISGNVideo,
} from '@hs-src/hosanna-bridge-targets/common/sg-api';
import {
  captureLumenVideoOrigin,
  getLumenVideoFrameInScene,
  getLumenVideoFrameRelativeTo,
  moveLumenVideoToStage,
  restoreLumenVideoToOrigin,
} from './LumenVideoPresentation';

class FakeNode {
  readonly children: FakeNode[] = [];
  private parent?: FakeNode;

  translation: [number, number] = [0, 0];
  scale: [number, number] = [1, 1];
  scaleRotateCenter: [number, number] = [0, 0];

  appendChild(child: FakeNode): void {
    child.detach();
    this.children.push(child);
    child.parent = this;
  }

  insertChild(child: FakeNode, index: number): void {
    child.detach();
    this.children.splice(index, 0, child);
    child.parent = this;
  }

  getParent(): FakeNode | undefined {
    return this.parent;
  }

  getChildCount(): number {
    return this.children.length;
  }

  getChild(index: number): FakeNode | undefined {
    return this.children[index];
  }

  isSameNode(node: FakeNode): boolean {
    return this === node;
  }

  private detach(): void {
    if (!this.parent) {
      return;
    }
    const index = this.parent.children.indexOf(this);
    if (index >= 0) {
      this.parent.children.splice(index, 1);
    }
    this.parent = undefined;
  }
}

class FakeVideoNode extends FakeNode {
  width = 0;
  height = 0;
  rotation = 0;
  opacity = 1;
  visible = true;
  mute = true;
  content: unknown;
  control: unknown;
  position = 0;
}

function asNode(node: FakeNode): ISGNNode {
  return node as unknown as ISGNNode;
}

function asVideo(video: FakeVideoNode): ISGNVideo {
  return video as unknown as ISGNVideo;
}

describe('LumenVideoPresentation', () => {
  it('composes nested translations, scales, and scale centres into a scene frame', () => {
    const root = new FakeNode();
    root.translation = [100, 50];
    root.scale = [2, 2];
    root.scaleRotateCenter = [10, 10];

    const row = new FakeNode();
    row.translation = [20, 30];
    row.scale = [0.5, 0.75];

    const video = new FakeVideoNode();
    video.translation = [10, 8];
    video.scale = [0.8, 0.5];
    video.scaleRotateCenter = [4, 2];
    video.width = 200;
    video.height = 100;

    root.appendChild(row);
    row.appendChild(video);

    expect(getLumenVideoFrameInScene(asVideo(video))).toEqual({
      x: 140.8,
      y: 113.5,
      width: 160,
      height: 75,
    });
  });

  it('expresses source bounds in the presentation container coordinate space', () => {
    const root = new FakeNode();
    root.translation = [100, 40];
    root.scale = [2, 2];

    const cell = new FakeNode();
    cell.translation = [50, 30];
    const video = new FakeVideoNode();
    video.translation = [10, 5];
    video.width = 20;
    video.height = 10;
    root.appendChild(cell);
    cell.appendChild(video);

    const overlay = new FakeNode();
    overlay.translation = [20, 10];
    overlay.scale = [0.5, 0.5];
    root.appendChild(overlay);

    expect(
      getLumenVideoFrameRelativeTo(asVideo(video), asNode(overlay))
    ).toEqual({
      x: 80,
      y: 50,
      width: 40,
      height: 20,
    });
  });

  it('moves one live player cell to preview to fullscreen and restores its exact origin', () => {
    const cell = new FakeNode();
    cell.translation = [48, 96];
    const poster = new FakeNode();
    const video = new FakeVideoNode();
    const foreground = new FakeNode();
    cell.appendChild(poster);
    cell.appendChild(video);
    cell.appendChild(foreground);

    video.translation = [17, 23];
    video.scale = [0.76, 0.82];
    video.scaleRotateCenter = [6, 7];
    video.rotation = 3;
    video.width = 520;
    video.height = 292;
    video.opacity = 0.64;
    video.visible = false;
    video.mute = true;
    video.content = { url: 'https://media.example.test/live-player.mp4' };
    video.control = 'play';
    video.position = 42.5;

    const originalContent = video.content;
    const originalControl = video.control;
    const originalPosition = video.position;
    const origin = captureLumenVideoOrigin(asVideo(video));
    expect(origin).toBeDefined();
    expect(origin?.childIndex).toBe(1);

    const previewStage = new FakeNode();
    moveLumenVideoToStage(
      asVideo(video),
      asNode(previewStage),
      1280,
      720
    );

    expect(previewStage.children).toEqual([video]);
    expect(previewStage.children[0]).toBe(video);
    expect(cell.children).toEqual([poster, foreground]);
    expect(video.visible).toBe(false);
    expect(video.content).toBe(originalContent);
    expect(video.control).toBe(originalControl);
    expect(video.position).toBe(originalPosition);

    const fullscreenStage = new FakeNode();
    moveLumenVideoToStage(
      asVideo(video),
      asNode(fullscreenStage),
      1920,
      1080
    );

    expect(previewStage.children).toEqual([]);
    expect(fullscreenStage.children).toEqual([video]);
    expect(fullscreenStage.children[0]).toBe(video);
    expect(video.visible).toBe(false);
    expect(video.content).toBe(originalContent);
    expect(video.control).toBe(originalControl);
    expect(video.position).toBe(originalPosition);

    restoreLumenVideoToOrigin(asVideo(video), origin!, true);

    expect(fullscreenStage.children).toEqual([]);
    expect(cell.children).toEqual([poster, video, foreground]);
    expect(cell.children[1]).toBe(video);
    expect(video.translation).toEqual([17, 23]);
    expect(video.scale).toEqual([0.76, 0.82]);
    expect(video.scaleRotateCenter).toEqual([6, 7]);
    expect(video.rotation).toBe(3);
    expect(video.width).toBe(520);
    expect(video.height).toBe(292);
    expect(video.opacity).toBe(0.64);
    expect(video.visible).toBe(true);
    expect(video.mute).toBe(true);
    expect(video.content).toBe(originalContent);
    expect(video.control).toBe(originalControl);
    expect(video.position).toBe(originalPosition);
  });
});
