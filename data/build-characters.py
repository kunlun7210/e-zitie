#!/usr/bin/env python3
"""Extract fields from the bundled Make Me a Hanzi dictionary (LGPL v3+).

This conversion changes data shape only. Original JSONL and license are in
dictionary-source.txt, dictionary-COPYING, and dictionary-LGPL.txt.
"""
import json
from pathlib import Path

root = Path(__file__).resolve().parent
fields = ['pinyin', 'radical', 'decomposition', 'matches']
characters = {}
for line in (root / 'dictionary-source.txt').read_text(encoding='utf-8').splitlines():
    row = json.loads(line)
    characters[row['character']] = {key: row.get(key) for key in fields}
(root / 'characters.json').write_text(
    json.dumps(characters, ensure_ascii=False, separators=(',', ':')),
    encoding='utf-8',
)
