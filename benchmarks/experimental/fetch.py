"""Populate a local cache of pinned wwPDB files. Never overwrite a changed file."""
import hashlib
import json
from pathlib import Path
import sys
from urllib.request import urlopen


def fetch(folder):
    folder.mkdir(exist_ok=True, parents=True)
    for row in json.loads(Path(__file__).with_name('registry.json').read_text()):
        name = row['id']+'.pdb'
        path = folder / name
        if path.exists():
            data = path.read_bytes()
        else:
            with urlopen('https://files.rcsb.org/download/'+name, timeout=60) as response:
                data = response.read()
        if hashlib.sha256(data).hexdigest() != row['sha256']:
            raise ValueError('Check wwPDB revision for '+name)
        if not path.exists():
            with path.open('xb') as f:
                f.write(data)
        print(name, 'OK')


if __name__ == '__main__':
    fetch(Path(sys.argv[1]))
