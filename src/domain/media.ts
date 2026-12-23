import sharp from 'sharp';
import { join } from 'node:path';

export function meetsStageSize(width: number, height: number) {
  return width >= 1280 && height >= 1280;
}

// Check local, reviewed media before enabling the high-resolution stage.
export async function stageMedia(folder: string) {
  const info = async (file: string) =>
    sharp(join(folder, file))
      .metadata()
      .catch(() => null);
  const still = await info('poster.png');
  if (!still || still.format !== 'png' || !meetsStageSize(still.width, still.height))
    return { custom: false, gif: false };
  const animation = await info('idle.gif');
  const gif =
    !!animation &&
    animation.format === 'gif' &&
    (animation.pages ?? 0) > 1 &&
    meetsStageSize(animation.width, animation.pageHeight ?? animation.height);
  return { custom: true, gif };
}
