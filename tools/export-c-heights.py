"""Export C district terrain, bridge decks and Central Station walking surfaces."""
from pathlib import Path
import subprocess
import sys

from PIL import Image, PngImagePlugin


ROOT = Path(__file__).resolve().parents[1]
SAMPLER = r"""
const fs=require('node:fs'), vm=require('node:vm');
for (const file of ['renderer','urban-quarter','plan','architecture','plaza-station','station-halls','fountain-court','island','campus'])
  vm.runInThisContext(fs.readFileSync('assets/'+file+'.js','utf8'), {filename:file+'.js'});
const [x0,z0,width,height,step]=process.argv.slice(1).map(Number);
const pixels=width*height, layers=Buffer.alloc(pixels*6);
for (let row=0;row<height;row++) for (let col=0;col<width;col++) {
  const p=Campus.mapPoint([x0+col*step,z0+row*step]);
  const ground=Campus.isWater(p) ? 0 : Campus.ground(...p);
  const deck=Campus.bridgeDeckAt(...p) ?? 0;
  const pos=2*(row*width+col);
  layers.writeUInt16LE(Math.round(ground*1000),pos);
  layers.writeUInt16LE(Math.round(deck*1000),2*pixels+pos);
  layers.writeUInt16LE(Math.round((Campus.centralStationFloor(...p) ?? 0)*1000),4*pixels+pos);
}
process.stdout.write(layers);
"""


def export(folder):
    origin = (890, 540)
    size = (701, 651)
    step = 0.5
    args = [str(v) for v in (*origin, *size, step)]
    raw = subprocess.check_output(["node", "-e", SAMPLER, *args], cwd=ROOT)
    length = 2 * size[0] * size[1]
    if len(raw) != 3 * length:
        raise ValueError("Incomplete height samples")
    folder.mkdir(parents=True, exist_ok=True)
    for i, (layer, zero) in enumerate((("ground", "lake surface"), ("deck", "no elevated bridge deck"),
                                       ("station", "outside the station walking surfaces"))):
        image = Image.frombytes("I;16", size, raw[i*length:(i+1)*length], "raw", "I;16")
        info = PngImagePlugin.PngInfo()
        info.add_text("Coordinates", "guide x=890+0.5*column; z=540+0.5*row")
        info.add_text("Height", "sample / 1000 scene units above lake; relative reconstruction")
        info.add_text("Zero", zero)
        image.save(folder / f"c-{layer}-16.png", pnginfo=info)


if __name__ == "__main__":
    export(Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "tmp" / "c-heights")
