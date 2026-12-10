import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { Spacer } from '@hs-src/hosanna-ui/views/groups/Spacer';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';

export function CoreSystemRigLayout(input: {
  title: string;
  summary: string;
  output: string;
  runLabel: string;
  onRun: () => void;
  onClear: () => void;
}): ViewStruct<ViewState> {
  const designWidth = readDesignWidth();
  const contentWidth = Math.max(320, Math.min(1800, designWidth - (120)));
  const runButtonWidth = 360;
  const clearButtonWidth = 180;
  const buttonSpacing = 24;
  const outputFontKey = undefined;
  const output = input.output;

  return VGroup([
    Label({ text: input.title, width: contentWidth }),
    Label({ text: input.summary, wrap: true, width: contentWidth }),
    Spacer({ height: 24 }),
    HGroup([
      Button({ text: input.runLabel, width: runButtonWidth, height: 50 }).isInitialFocus().onClick(input.onRun),
      Button({ text: 'Clear', width: clearButtonWidth, height: 50 }).onClick(input.onClear),
    ]).itemSpacing(buttonSpacing),
    Spacer({ height: 24 }),
    Label({ text: output, wrap: true, width: contentWidth, height: 620, maxLines: 24, fontKey: outputFontKey }),
  ]);
}

function readDesignWidth(): number {
  const value = (GetGlobalAA() as Record<string, unknown>).__hs_design_width;
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 1920;
}

