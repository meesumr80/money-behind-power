import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ink, timing } from "./brand";
import { ActScene } from "./components/ActScene";
import { BorderScene } from "./components/BorderScene";
import { Captions } from "./components/Captions";
import { ChartScene } from "./components/ChartScene";
import { CountryScene } from "./components/CountryScene";
import { KenBurns } from "./components/KenBurns";
import { MapScene } from "./components/MapScene";
import { MoneyFlow } from "./components/MoneyFlow";
import { QuoteCard } from "./components/QuoteCard";
import { Skit } from "./components/Skit";
import { Timeline } from "./components/Timeline";
import { TitleCard } from "./components/TitleCard";
import { VideoClip } from "./components/VideoClip";
import { captions, manifests } from "./content";
import type { Manifest, Scene } from "./types";

const SceneView: React.FC<{ scene: Scene; base: string }> = ({ scene, base }) => {
  switch (scene.type) {
    case "image":
      return <KenBurns {...scene.props} base={base} />;
    case "video":
      return <VideoClip {...scene.props} base={base} />;
    case "map":
      return <MapScene {...scene.props} />;
    case "moneyflow":
      return <MoneyFlow {...scene.props} />;
    case "borders":
      return <BorderScene {...scene.props} />;
    case "timeline":
      return <Timeline {...scene.props} />;
    case "chart":
      return <ChartScene {...scene.props} />;
    case "act":
      return <ActScene {...scene.props} />;
    case "country":
      return <CountryScene {...scene.props} />;
    case "skit":
      return <Skit {...scene.props} base={base} />;
    case "title":
      return <TitleCard {...scene.props} />;
    case "quote":
      return <QuoteCard {...scene.props} />;
  }
};

const CrossFade: React.FC<{ first: boolean; children: React.ReactNode }> = ({ first, children }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: first ? 1 : interpolate(frame, [0, timing.crossfadeFrames], [0, 1], { extrapolateRight: "clamp" }),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Music level at time t: fades at both ends, ducks under skits. */
const musicLevel = (m: Manifest, t: number, total: number) => {
  const fade = Math.min(1, t / timing.musicFadeSec, (total - t) / timing.musicFadeSec);
  let duck = 1;
  for (const s of m.scenes) {
    if (s.type !== "skit" || t < s.start - 0.4 || t > s.end + 0.4) continue;
    const inside = Math.min(1, (t - s.start + 0.4) / 0.4, (s.end + 0.4 - t) / 0.4);
    duck = 1 - inside * (1 - timing.skitDuck);
  }
  return Math.max(0, fade) * duck;
};

export const Video: React.FC<{ id: string }> = ({ id }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const m = manifests[id];
  const base = `videos/${id}`;
  const f = (sec: number) => Math.round(sec * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: ink }}>
      {m.scenes.map((scene, i) => (
        <Sequence
          key={scene.id}
          name={`${scene.id} ${scene.type}`}
          from={f(scene.start)}
          durationInFrames={Math.max(1, f(scene.end) - f(scene.start) + timing.crossfadeFrames)}
        >
          <CrossFade first={i === 0}>
            <SceneView scene={scene} base={base} />
          </CrossFade>
        </Sequence>
      ))}

      {m.burnCaptions ? <Captions pages={captions[id] ?? []} /> : null}

      {m.narration &&
        m.narrationSegments.map((s) => (
          <Sequence
            key={s.at}
            name="Narration"
            layout="none"
            from={f(s.at)}
            durationInFrames={Math.max(1, f(s.at + s.to - s.from) - f(s.at))}
          >
            <Audio src={staticFile(`${base}/${m.narration}`)} trimBefore={f(s.from)} />
          </Sequence>
        ))}

      {(m.sfx ?? []).map((s, i) => {
        const length = Math.max(2, f(s.seconds));
        // Ends softly, also when it is cut short; long sounds start softly too.
        const soft = Math.min(length / 2, s.seconds > 5 ? 12 : 4);
        return (
          <Sequence key={`sfx${i}`} name={`Sound: ${s.name}`} layout="none" from={f(s.at)} durationInFrames={length}>
            <Audio
              src={staticFile(`shared/sfx/${s.name}.mp3`)}
              volume={(frame) => s.volume * Math.min(1, s.seconds > 5 ? (frame + 1) / soft : 1, Math.max(0, (length - frame) / soft))}
            />
          </Sequence>
        );
      })}

      {m.music.map((track, i) => {
        const from = f(track.from);
        const end = m.music[i + 1] ? f(m.music[i + 1].from) : durationInFrames;
        if (from >= end) return null;
        return (
          <Sequence key={track.file + track.from} name="Music" layout="none" from={from} durationInFrames={end - from}>
            <Audio
              loop
              loopVolumeCurveBehavior="extend"
              src={staticFile(track.file)}
              volume={(frame) => track.volume * musicLevel(m, track.from + frame / fps, durationInFrames / fps)}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
