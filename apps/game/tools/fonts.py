"""Small copies of the website fonts for the game: Latin letters and the naira sign only.
Run in apps/game: uv run --with fonttools --with brotli python tools/fonts.py"""
import os
from fontTools import subset
TEXT = ['--unicodes=U+0020-007E,U+00A0-017F,U+0300-0304,U+0323,U+1E00-1EFF,U+2013-2026,U+20A6,U+2212']
for src, out, extra in (
    ('../../fonts/Anton-Regular.ttf', 'anton.woff2', ['--flavor=woff2']),
    ('../../fonts/Quicksand-VariableFont_wght.ttf', 'quicksand.woff2', ['--flavor=woff2']),
    ('../../fonts/Anton-Regular.ttf', 'anton-3d.ttf', []),
):
    subset.main([src, *TEXT, *extra, '--layout-features=*', f'--output-file=src/assets/{out}'])
    print(out, os.path.getsize(f'src/assets/{out}'))
