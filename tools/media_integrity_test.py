#!/usr/bin/env python3
"""Offline Git media integrity and generated-art catalog test. Python 3.9+.

Run from a checkout: python3 tools/media_integrity_test.py
Add --manifest - for JSON with one SHA-256 record per path, or
--manifest PATH for a new file. This checks bytes, signatures and catalog
dimensions. It does not decode images, play audio or prove a frame rendered.
"""
import argparse
from collections import Counter
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import stat
import struct
import subprocess
import sys

MEDIA = {'.png': 'png', '.svg': 'svg', '.jpg': 'jpeg', '.jpeg': 'jpeg',
         '.wav': 'wav', '.woff2': 'woff2'}
CATALOG = 'client/assets/drive/generated-art.json'
EXTRACTED = 'client/assets/drive/extracted/'


def git(root, *args):
    return subprocess.run(['git', '-C', root, *args], check=True, stdout=subprocess.PIPE,
                          stderr=subprocess.PIPE).stdout


def inventory(root, revision):
    # -z preserves spaces, tabs, newlines, and non-ASCII bytes in Git paths.
    tree = git(root, 'ls-tree', '-rz', '-l', '--full-tree', revision)
    for record in tree.split(b'\0'):
        if not record:
            continue
        metadata, name = record.split(b'\t', 1)
        path = os.fsdecode(name)
        if path != CATALOG and PurePosixPath(path).suffix.lower() not in MEDIA:
            continue
        mode, kind, oid, size = metadata.split()
        yield {'path': path, 'git_blob': oid.decode('ascii'),
               'git_bytes': int(size) if size.isdigit() else None,
               'regular': kind == b'blob' and mode in (b'100644', b'100755')}


def signature(header, size):
    if header.startswith(b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR') and len(header) >= 33:
        width, height = struct.unpack_from('>II', header, 16)
        if width and height:
            return 'png', [width, height]
    if header.startswith(b'\xff\xd8\xff') and size >= 4:
        return 'jpeg', None
    if header.startswith(b'wOF2') and size >= 48 and int.from_bytes(header[8:12], 'big') == size:
        return 'woff2', None
    if header.startswith(b'RIFF') and header[8:12] == b'WAVE' and size >= 44:
        return 'wav', None
    if b'<svg' in header.lower():
        return 'svg', None
    return 'unknown', None


def inspect(root, record, algorithm):
    relative = record['path']
    path = root / relative
    problems = record['errors'] = []
    if not record.pop('regular') or path.resolve() != path:
        problems.append('not a regular tracked file or contains symlink')
        return None
    info = path.stat()
    if not stat.S_ISREG(info.st_mode):
        problems.append('not a regular working file')
        return None
    obj = hashlib.new(algorithm)
    obj.update(f'blob {info.st_size}\0'.encode('ascii'))
    sha = hashlib.sha256()
    count = 0
    header = b''
    body = bytearray() if relative == CATALOG else None
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            if not count:
                header = block[:4096]
            count += len(block)
            obj.update(block)
            sha.update(block)
            if body is not None:
                body.extend(block)
    record.update(bytes=count, sha256=sha.hexdigest(), live_blob=obj.hexdigest())
    if count != record['git_bytes'] or count != info.st_size:
        problems.append('size mismatch')
    if record['live_blob'] != record['git_blob']:
        problems.append('Git blob mismatch')
    if body is None:
        actual, dimensions = signature(header, count)
        record['format'] = actual
        if dimensions:
            record['dimensions'] = dimensions
        if actual == 'unknown':
            problems.append('unrecognized media header')
    return body


def check_catalog(body, files, errors):
    if body is None:
        errors.append('missing generated-art catalog')
        return 0
    try:
        catalog = json.loads(body)
    except (UnicodeError, ValueError):
        errors.append('invalid catalog JSON')
        return 0
    rows = catalog.get('entries') if isinstance(catalog, dict) else None
    if not isinstance(rows, list) or not rows:
        errors.append('missing or empty catalog entries')
        return 0
    seen, names, kinds = set(), set(), Counter()
    for index, entry in enumerate(rows):
        if not isinstance(entry, dict) or any(
                not isinstance(entry.get(k), str) or not entry[k]
                for k in ('src', 'name', 'kind')):
            errors.append(f'entry {index}: invalid src, name or kind')
            continue
        src, name = entry['src'], entry['name']
        path = 'client/' + src
        if path in seen:
            errors.append(f'entry {index}: duplicate catalog path {path}')
        if name in names:
            errors.append(f'entry {index}: duplicate catalog name {name}')
        seen.add(path)
        names.add(name)
        kinds[entry['kind']] += 1
        if not path.startswith(EXTRACTED) or path not in files or not path.endswith('.png'):
            errors.append(f'entry {index}: untracked or invalid extracted PNG path {path}')
            continue
        if PurePosixPath(path).stem != name:
            errors.append(f'entry {index}: name differs from file stem {path}')
        dims = [entry.get('w'), entry.get('h')]
        if any(type(d) is not int or d < 1 for d in dims) or files[path].get('dimensions') != dims:
            errors.append(f'entry {index}: PNG dimensions disagree with catalog {path}')
    extracted = {p for p in files if p.startswith(EXTRACTED) and p.lower().endswith('.png')}
    errors.extend('uncatalogued extracted PNG ' + p for p in sorted(extracted - seen))
    if catalog.get('counts') != dict(kinds):
        errors.append('catalog counts disagree with entry kinds')
    return len(rows)


def verify(start, strict):
    root = Path(os.fsdecode(git(start, 'rev-parse', '--show-toplevel').rstrip(b'\n'))).resolve()
    revision = git(root, 'rev-parse', '--verify', 'HEAD^{commit}').decode().strip()
    algorithm = {40: 'sha1', 64: 'sha256'}[len(revision)]
    files, errors, warnings = {}, [], []
    catalog = body = None
    for record in inventory(root, revision):
        path = record['path']
        try:
            data = inspect(root, record, algorithm)
        except (OSError, RuntimeError, ValueError) as exc:
            data = None
            record['errors'] = [type(exc).__name__]
        if path == CATALOG:
            catalog, body = record, data
        else:
            files[path] = record
            signature_type = record.get('format')
            expected = MEDIA[PurePosixPath(path).suffix.lower()]
            if signature_type and signature_type != 'unknown' and signature_type != expected:
                message = f'{path}: extension indicates {expected}, header indicates {signature_type}'
                (errors if strict else warnings).append(message)
        errors.extend(f'{path}: {message}' for message in record['errors'])
    if not files:
        errors.append('empty Git media inventory')
    entries = check_catalog(body, files, errors)
    if git(root, 'rev-parse', '--verify', 'HEAD^{commit}').decode().strip() != revision:
        errors.append('HEAD changed during verification')
    summary = {
        'ok': not errors, 'commit': revision, 'git_object_format': algorithm,
        'media_files': len(files), 'media_bytes': sum(r.get('bytes', 0) for r in files.values()),
        'media_matching_git': sum(r.get('live_blob') == r['git_blob'] and
                                  r.get('bytes') == r['git_bytes'] for r in files.values()),
        'extensions': dict(Counter(PurePosixPath(p).suffix.lower() for p in files)),
        'formats': dict(Counter(r.get('format', 'unreadable') for r in files.values())),
        'catalog_entries': entries, 'catalog': catalog, 'strict_formats': strict,
        'errors': errors, 'warnings': warnings,
    }
    return summary, list(files.values())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path.cwd(), help='working tree to verify')
    parser.add_argument('--manifest', metavar='PATH', help='save full JSON to a new file, or - for stdout')
    parser.add_argument('--strict-formats', action='store_true', help='fail on suffix/header mismatches')
    args = parser.parse_args()
    try:
        summary, records = verify(args.root, args.strict_formats)
        if args.manifest:
            report = {**summary, 'files': records}
            if args.manifest == '-':
                json.dump(report, sys.stdout, indent=2)
                print()
                return 0 if summary['ok'] else 1
            with open(args.manifest, 'x', encoding='utf-8') as output:
                json.dump(report, output, indent=2)
                output.write('\n')
        print(json.dumps(summary, indent=2))
        return 0 if summary['ok'] else 1
    except (OSError, subprocess.CalledProcessError, KeyError, ValueError) as exc:
        print(json.dumps({'ok': False, 'error': type(exc).__name__,
                          'message': 'Check Git HEAD, working tree and output file availability.'}))
        return 2


if __name__ == '__main__':
    sys.exit(main())
