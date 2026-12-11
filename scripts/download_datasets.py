"""Fetch public source snapshots. Run importer separately after inspection."""
import json
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
raw = Path(__file__).resolve().parents[1] / 'data/raw'
raw.mkdir(parents=True, exist_ok=True)
urls = {
 'off-allergens.txt':'https://raw.githubusercontent.com/openfoodfacts/openfoodfacts-server/main/taxonomies/allergens.txt',
 'off-LICENSE.txt':'https://raw.githubusercontent.com/openfoodfacts/openfoodfacts-server/main/LICENSE',
 'off-README.md':'https://raw.githubusercontent.com/openfoodfacts/openfoodfacts-server/main/README.md',
 'filtered_data.csv':'https://huggingface.co/datasets/joackimagno/filtered-filipino-recipes/resolve/main/filtered_data.csv',
 'filipino-files.json':'https://huggingface.co/api/datasets/joackimagno/filtered-filipino-recipes/tree/main',
 'filipino-metadata.json':'https://huggingface.co/api/datasets/joackimagno/filtered-filipino-recipes',
}
for name, url in urls.items():
    with urllib.request.urlopen(url, timeout=30) as response:
        content = response.read()
    (raw / name).write_bytes(content)
    print(name, len(content), 'bytes')
(raw / 'download_sources.json').write_text(json.dumps({'downloaded_at':datetime.now(timezone.utc).isoformat(), 'urls':urls},indent=2)+'\n')
