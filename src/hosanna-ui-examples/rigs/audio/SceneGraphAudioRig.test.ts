import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('SceneGraphAudioRig source contract', () => {
  const source = readFileSync(join(process.cwd(), 'src/hosanna-ui-examples/rigs/audio/SceneGraphAudioRig.ts'), 'utf8');

  it('creates a SceneGraph Audio node directly', () => {
    expect(source).toContain("CreateObject<ISGNAudio>('roSGNode', 'Audio')");
  });

  it('drives playback through Audio fields instead of a Video fallback', () => {
    expect(source).toContain('AudioControl.Play');
    expect(source).toContain('audioNode.control');
    expect(source).toContain('audioNode.seek');
    expect(source).not.toContain("'Video'");
    expect(source).not.toContain('"Video"');
  });

  it('includes a bundled SoundEffect smoke trigger', () => {
    expect(source).toContain("CreateObject<ISGNSoundEffect>('roSGNode', 'SoundEffect')");
    expect(source).toContain("this.soundEffectNode.uri = SFX_URI");
    expect(source).toContain("this.soundEffectNode.control = 'play'");
  });

  
});
