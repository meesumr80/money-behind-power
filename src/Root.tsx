import { Composition, Folder, Still } from "remotion";
import { Thumbnail } from "./components/Thumbnail";
import { manifests, thumbs } from "./content";
import { Video } from "./Video";

export const Root: React.FC = () => (
  <>
    <Folder name="Videos">
      {Object.entries(manifests).map(([id, m]) => (
        <Composition
          key={id}
          id={id}
          component={Video}
          defaultProps={{ id }}
          fps={m.fps}
          width={m.width}
          height={m.height}
          durationInFrames={Math.max(1, Math.round((m.scenes.at(-1)?.end ?? 1) * m.fps))}
        />
      ))}
    </Folder>
    <Folder name="Thumbnails">
      {Object.entries(thumbs).flatMap(([id, specs]) =>
        specs.map((spec) => (
          <Still
            key={`${id}-${spec.key}`}
            id={`Thumb-${id.slice(0, 3)}-${spec.key}`}
            component={Thumbnail}
            defaultProps={{ video: id, spec }}
            width={1280}
            height={720}
          />
        )),
      )}
    </Folder>
  </>
);
