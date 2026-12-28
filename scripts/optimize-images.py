"""Recompress oversized showroom/editorial WebP assets without changing their dimensions."""
from pathlib import Path
from PIL import Image
from io import BytesIO
root=Path(__file__).resolve().parents[1]/'public'/'garments'
for p in sorted(root.glob('*.webp')):
    before=p.stat().st_size
    if before<50000: continue
    with Image.open(p) as img:
        img.load()
        # Preserve geometry/alpha and original framing; quantize quality only.
        target=95000 if 'mobile' not in p.name else 42000
        if p.name=='footwear-boutique.webp': target=135000
        best=None
        for quality in [80,76,72,68,64,60]:
            b=BytesIO();img.save(b,'WEBP',quality=quality,method=6,alpha_quality=95)
            if len(b.getvalue())<before: best=b.getvalue()
            if len(b.getvalue())<=target: break
        if best and len(best)<before*.9:
            print(f'{p.name}: {before/1024:.1f} KB → {len(best)/1024:.1f} KB')
            p.write_bytes(best)
