import { Video } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import { ink } from "../brand";
import type { VideoClipProps } from "../types";
import { MissingAsset } from "./Backdrop";
import { MapNote } from "./WorldMap";

export const VideoClip: React.FC<VideoClipProps & { base: string }> = ({ src, base, note, noteAt, missing, label }) => {
  if (missing) return <MissingAsset file={src} label={label} />;
  return (
    <AbsoluteFill style={{ backgroundColor: ink }}>
      <Video muted loop src={staticFile(`${base}/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <MapNote text={note} at={noteAt} />
    </AbsoluteFill>
  );
};
