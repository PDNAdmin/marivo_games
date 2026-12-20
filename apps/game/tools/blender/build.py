"""Builds the MARIVO 3D models. Run from anywhere:
   blender -b --factory-startup -P apps/game/tools/blender/build.py -- [names...] [--no-render]
Started from Codex's kit of 20 Dec 2026, finished with gold and matte materials, paving and baked soft shadows."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parent
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for module in ['kit','town','landmarks','props','planet','board','export']:
 p=root/(module+'.py')
 if p.exists():exec(compile(p.read_text(encoding='utf8'),str(p),'exec'))
picked=[a for a in args if not a.startswith('--')] or names
for n in picked:
 begin(n);globals()[n]()
 finish(**AO.get(n,{}))
 after=globals().get(n+'_after')
 if after:after()
 export(n)
 if '--no-render' not in args and '--quick' not in args:
  studio()
  for view in ['front','side','top']:render(S,view)
