"""Assemble newly photographed campus frames with the original titles and sound mix.

python -B tools/monster-rise-film/compose.py ORIGINAL_PROMO_TOOLS --ffmpeg FFMPEG
Requires Pillow and the fonts used by the original title generator.
"""
import argparse
import runpy
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REFERENCE = ROOT / "activities/playloop-arcade/media/monster-rise.mp4"
OUTPUT = ROOT / "activities/monster-rise/assets/lianqiu-rebirth.mp4"

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("promo_tools", type=Path)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    parser.add_argument("--work", type=Path, default=ROOT / ".render-check/lake-film")
    args = parser.parse_args()
    promo, work, ffmpeg = args.promo_tools.resolve(), args.work.resolve(), args.ffmpeg
    sys.path.insert(0, str(promo))
    source = runpy.run_path(str(promo / "compose-rebirth.py"))
    cues = runpy.run_path(str(promo / "narration.py"))["CUES"]
    # Last frame boundary of each subtitle fade in the supplied 30 fps cut.
    end_frames = dict(past=77, restart=177, destroy=283, stronger=480, city=615, revenge=753)
    for cue in cues:
        cue["end"] = end_frames[cue["id"]] / 30
    subprocess.run([sys.executable, "-B", str(promo / "overlays-rebirth.py"),
                    "--out", str(work / "overlays")], check=True)
    source["subtitles"](work, cues)
    clips = work / "clips"
    clips.mkdir(exist_ok=True)
    shots, offset = [], 0
    for index, (name, _, duration, title, start, count) in enumerate(source["PLAN"]):
        folder = work / name
        if not all((folder / f"{frame:05}.jpg").exists() for frame in range(start, start + count)):
            raise FileNotFoundError(f"Incomplete capture for {name}")
        shots.append(dict(shot=name, source_dir=folder, source_start=start, source_frames=count,
                          start=offset, duration=duration, speed_factor=duration * 30 / count,
                          title=title, file=str(clips / f"{index:02}-{name}.mp4")))
        offset += duration
    common = [ffmpeg, "-y", "-hide_banner", "-loglevel", "error", "-filter_complex_threads", "1"]
    for shot in shots:
        name, duration = shot["shot"], shot["duration"]
        inputs = ["-framerate", "30", "-start_number", str(shot["source_start"]), "-i", str(Path(shot["source_dir"]) / "%05d.jpg"),
                  "-loop", "1", "-framerate", "30", "-i", str(work / "overlays" / f"{shot['title']}.png")]
        top_in = .1 if name in {"small", "beast"} else .2
        filters = [f"[0:v]trim=end_frame={shot['source_frames']},setpts={shot['speed_factor']}*(PTS-STARTPTS),fps=30,tpad=stop_mode=clone:stop_duration=0.1,"
                   "eq=contrast=1.025:saturation=0.98:brightness=-0.008[base]",
                   f"[1:v]format=rgba,fade=t=in:st=0:d={top_in}:alpha=1,fade=t=out:st={duration - .15}:d=0.15:alpha=1[title]",
                   "[base][title]overlay=shortest=1:format=rgb[v0]"]
        current, next_input = "v0", 2
        for cue in cues:
            lo, hi = max(0., cue["start"] - shot["start"]), min(duration, cue["end"] - shot["start"])
            if hi <= lo:
                continue
            inputs += ["-loop", "1", "-framerate", "30", "-t", str(hi - lo), "-i", str(work / "subtitles" / f"{cue['id']}.png")]
            filters += [f"[{next_input}:v]format=rgba,fade=t=in:st=0:d=0.06:alpha=1,"
                        f"fade=t=out:st={max(0.,hi-lo-.1)}:d=0.1:alpha=1,setpts=PTS+{lo}/TB[sub{next_input}]",
                        f"[{current}][sub{next_input}]overlay=eof_action=pass:enable='between(t,{lo},{hi})':format=rgb[v{next_input}]"]
            current = f"v{next_input}"
            next_input += 1
        finish = f"[{current}]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1"
        if name == "defeat":
            finish += ",fade=t=out:st=3.25:d=0.55"
        if name == "reborn":
            finish += ",fade=t=in:st=0:d=0.22"
        if name == "end":
            finish += ",fade=t=out:st=2.55:d=0.45"
        filters.append(finish + "[out]")
        subprocess.run(common + inputs + ["-filter_complex", ";".join(filters), "-map", "[out]", "-an",
                       "-frames:v", str(duration * 30), "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "23",
                       "-profile:v", "high", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709",
                       "-color_primaries", "bt709", "-color_trc", "bt709", shot["file"]], check=True)
        print(f"Encoded {name}: {shot['start']}–{shot['start'] + duration}s", flush=True)
    concat = clips / "concat.txt"
    concat.write_text("\n".join(f"file '{Path(shot['file']).name}'" for shot in shots), encoding="utf-8")
    movie = clips / OUTPUT.name
    subprocess.run(common + ["-f", "concat", "-safe", "1", "-i", str(concat), "-i", str(REFERENCE),
                   "-map", "0:v:0", "-map", "1:a:0", "-c", "copy", "-movflags", "+faststart", str(movie)], check=True)
    # Windows media readers can allow writes while keeping a handle that prevents rename.
    try:
        movie.replace(OUTPUT)
    except PermissionError:
        shutil.copyfile(movie, OUTPUT)

if __name__ == "__main__":
    main()
