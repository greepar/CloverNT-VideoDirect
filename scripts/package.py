import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
version = json.loads(Path('package.json').read_text())['version']
release = Path('release')
release.mkdir(exist_ok=True)
archive = release / f'VideoDirect-v{version}.zip'
with ZipFile(archive, 'w', ZIP_DEFLATED) as z:
    for file in sorted(Path('dist/VideoDirect').rglob('*')):
        if file.is_file():
            z.write(file, file.relative_to('dist'))
checksum = hashlib.sha256(archive.read_bytes()).hexdigest()
(release / 'SHA256SUMS.txt').write_text(f'{checksum}  {archive.name}\n')
print(archive)
