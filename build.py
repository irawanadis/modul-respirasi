#!/usr/bin/env python3
"""Rakit src/ menjadi Belajar_Respirasi_Interaktif.html dan aplikasi web (PWA) di docs/."""
import glob, hashlib, html, json, re, shutil, sys
from pathlib import Path
ROOT = Path(__file__).parent
SRC = ROOT / 'src'
sys.path.insert(0, str(SRC))
from gambar import FIG

GAL = []
SUB = re.compile(r'(?<![A-Za-z0-9])((?:Pa|PA|P|pa|Fi|FE|Sa|Sp|Ca|S|V̇|V|cmH|Pet|Et|tc|Tc|NaH|KH|H)?)(CO2|O2|CO3)(?![A-Za-z0-9])')
PLAIN = [('cmH2O', 'cmH<sub>2</sub>O'), ('H2O', 'H<sub>2</sub>O'), ('H2CO3', 'H<sub>2</sub>CO<sub>3</sub>'), ('H2S', 'H<sub>2</sub>S'),
         ('SO2', 'SO<sub>2</sub>'), ('NO2', 'NO<sub>2</sub>'), ('COCl2', 'COCl<sub>2</sub>'), ('Cl2', 'Cl<sub>2</sub>'), ('NH3', 'NH<sub>3</sub>'), ('NH4', 'NH<sub>4</sub>'), ('FEV1', 'FEV<sub>1</sub>')]


def teks(t):
    t = html.escape(t, quote=False).replace('&lt;br&gt;', '<br>')
    for a, b in PLAIN:
        t = re.sub(r'(?<![A-Za-z0-9>])' + a + r'(?![A-Za-z0-9])', b, t)
    t = SUB.sub(lambda m: m[1] + {'CO2': 'CO<sub>2</sub>', 'O2': 'O<sub>2</sub>', 'CO3': 'CO<sub>3</sub>'}[m[2]], t)
    return t


def inl(t):
    t = teks(t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)

    def tautan(m):
        a, b = m[1].split('|')
        LINKS.append(a)
        return f'<a href="#/viz?c={a[4:]}">{b}</a>' if a.startswith('viz:') else f'<a href="#/{"s" if "-" in a else "m"}/{a}">{b}</a>'
    return re.sub(r'\[\[(.+?)\]\]', tautan, t)


LINKS = []
BOX = {'exam': '★', 'note': 'i', 'mech': '⚙', 'sum': '∑', 'clin': '+', 'rehab': '♥', 'err': '!', 'case': '◎'}


def blok(baris):
    out, i = [], 0
    while i < len(baris):
        b = baris[i]
        if not b.strip():
            i += 1
        elif b.startswith('### '):
            out.append(f'<h3>{inl(b[4:])}</h3>'); i += 1
        elif b[:2] in ('- ', '+ '):
            k = b[:2]; it = []
            while i < len(baris) and baris[i].startswith(k):
                it.append(f'<li>{inl(baris[i][2:])}</li>'); i += 1
            out.append(f'<ul{" class=full" if k == "- " else ""}>{"".join(it)}</ul>')
        elif re.match(r'\d+\. ', b):
            it = []
            while i < len(baris) and re.match(r'\d+\. ', baris[i]):
                it.append(f'<li>{inl(baris[i].split(". ", 1)[1])}</li>'); i += 1
            out.append(f'<ol class="steps">{"".join(it)}</ol>')
        elif b.startswith('T: ') or b.startswith('|'):
            jud = ''
            if b.startswith('T: '):
                jud = b[3:]; i += 1
            br = []
            while i < len(baris) and baris[i].startswith('|'):
                br.append([inl(c.strip()) for c in baris[i].strip().strip('|').split('|')]); i += 1
            n = len(br[0])
            for r in br:
                if len(r) != n: GAL.append(f'kolom tabel beda: {jud} :: {r[0]}')
            th = ''.join(f'<th scope="col">{c}</th>' for c in br[0])
            td = ''.join('<tr>' + f'<th scope="row">{r[0]}</th>' + ''.join(f'<td>{c}</td>' for c in r[1:]) + '</tr>' for r in br[1:])
            out.append(f'<figure class="tblwrap">{f"<figcaption>{inl(jud)}</figcaption>" if jud else ""}<div class="tscroll"><table{" class=sempit" if n < 4 else ""}><thead><tr>{th}</tr></thead><tbody>{td}</tbody></table></div></figure>')
        elif b.startswith('!box '):
            k, jud = b[5:].split('|', 1); isi = []; i += 1
            while baris[i].strip() != '!end':
                isi.append(baris[i]); i += 1
            i += 1
            out.append(f'<div class="box b-{k}"><div class="bh"><span class="bi" aria-hidden="true">{BOX[k]}</span>{inl(jud)}</div><div class="bb">{blok(isi)}</div></div>')
        elif b.startswith('? '):
            q, a = b[2:].split('||')
            out.append(f'<div class="recall full"><div class="rq"><span class="rqi" aria-hidden="true">?</span><p>{inl(q.strip())}</p></div><button type="button" class="rbtn" aria-expanded="false">Tampilkan jawaban</button><div class="ra" hidden><p>{inl(a.strip())}</p></div></div>'); i += 1
        elif b.startswith('fig: '):
            k, jud, cap = [x.strip() for x in b[5:].split('|')]
            USED.add(k)
            out.append(f'<figure class="fig gsvg"><div class="tscroll">{FIG[k]}</div><figcaption><b>{inl(jud)}</b> {inl(cap)}</figcaption></figure>'); i += 1
        elif b.startswith('viz: '):
            VZ.add(b[5:].strip()); out.append(f'<div class="vizmount" data-viz="{b[5:].strip()}"></div>'); i += 1
        else:
            out.append(f'<p>{inl(b)}</p>'); i += 1
    return '\n'.join(out)


USED, VZ = set(), set()


def polos(h):
    h = re.sub(r'<svg.*?</svg>', '', re.sub(r'</?(?:sub|b)>', '', h), flags=re.S)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h))).strip()


def bab():
    mods = []
    for f in sorted(glob.glob(str(SRC / 'konten' / 'g*.txt'))):
        m = s = None; ref = []
        for ln in Path(f).read_text(encoding='utf-8').splitlines():
            if ln.startswith('# '):
                i, p, t, g = [x.strip() for x in ln[2:].split('|')]
                m = dict(id=i, g='m', part=p, num=i[1:], title=t, slides='-', goal=g, sections=[]); mods.append(m)
            elif ln.startswith('## '):
                i, t = [x.strip() for x in ln[3:].split('|')]
                s = dict(id=f'{m["id"]}-{i}', title=t, slides='-', b=[]); m['sections'].append(s)
            elif ln.startswith('ref: '):
                ref.append(ln[5:])
            elif s:
                s['b'].append(ln)
        for s in m['sections']:
            s['html'] = blok(s.pop('b'))
        if ref:
            m['sections'][-1]['html'] += '<details class="refs"><summary>Referensi</summary><ol>' + ''.join(f'<li>{inl(r)}</li>' for r in ref) + '</ol></details>'
        else: GAL.append('tanpa referensi: ' + m['id'])
        for s in m['sections']: s['text'] = polos(s['html'].split('<details class="refs">')[0])
    mods.sort(key=lambda m: int(m['num']))
    return mods


def opsi(d, ln):
    a, b = [x.strip() for x in ln[2:].split('||')]
    if ln[0] == '+':
        if d.get('ans') is not None: GAL.append('dua jawaban: ' + d['stem'][:60])
        d['ans'] = len(d['opts']); d['why'] = inl(b)
    else: d['wrong'][str(len(d['opts']))] = inl(b)
    d['opts'].append(inl(a))


def kuis():
    out = []; d = None
    for ln in (SRC / 'konten/kuis.txt').read_text(encoding='utf-8').splitlines():
        if ln.startswith('@ '):
            l, c = [x.strip() for x in ln[2:].split('|')]
            LINKS.append(l)
            d = dict(id=f'q{len(out)+1}', m=l.split('-')[0], g='m', concept=c, link=l, src='', opts=[], wrong={}, ans=None); out.append(d)
        elif ln.startswith('? '): d['stem'] = inl(ln[2:])
        elif ln[:2] in ('+ ', '- '): opsi(d, ln)
    return out


def kartu():
    out = []
    for ln in (SRC / 'konten/kartu.txt').read_text(encoding='utf-8').splitlines():
        if ln.strip():
            m, t, f, b = [x.strip() for x in ln.split('|')]
            out.append(dict(id=f'c{len(out)+1}', m=m, g='m', t=t, f=inl(f), b=inl(b)))
    return out


def kasus():
    out = []; c = st = None
    for ln in (SRC / 'konten/kasus.txt').read_text(encoding='utf-8').splitlines():
        if ln.startswith('@case '):
            i, t, f = [x.strip() for x in ln[6:].split('|')]
            c = dict(id=i, g='m', title=inl(t), focus=inl(f), intro='', steps=[]); out.append(c)
        elif ln.startswith('intro: '): c['intro'] = inl(ln[7:])
        elif ln.startswith('@step '):
            st = dict(title=inl(ln[6:]), info=[], opts=[], wrong={}, ans=None); c['steps'].append(st)
        elif ln.startswith('? '): st['stem'] = inl(ln[2:])
        elif ln[:2] in ('+ ', '- '): opsi(st, ln)
        elif ln.strip(): st['info'].append(ln)
    for c in out:
        for s in c['steps']: s['info'] = blok(s['info'])
    return out


def pwa(page):
    kepala = '<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#1f4e86">\n<link rel="apple-touch-icon" href="ikon-192.png">\n</head>'
    page = page.replace('</head>', kepala, 1).replace('</body>\n</html>', "<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');</script>\n</body>\n</html>")
    docs = ROOT / 'docs'
    docs.mkdir(exist_ok=True)
    for f in (SRC / 'pwa').iterdir(): shutil.copy(f, docs / f.name)
    (docs / 'index.html').write_text(page, encoding='utf-8')
    sidik = hashlib.sha256(b''.join(f.read_bytes() for f in sorted(docs.iterdir()) if f.name != 'sw.js')).hexdigest()[:12]
    (docs / 'sw.js').write_text((SRC / 'pwa/sw.js').read_text(encoding='utf-8').replace('VERSI', sidik), encoding='utf-8')


def main():
    mods = bab(); q = kuis(); k = kartu(); ks = kasus()
    mid = {m['id'] for m in mods}; sid = {s['id'] for m in mods for s in m['sections']}
    kal = (SRC / 'kalkulator.js').read_text(encoding='utf-8')
    viz = set(re.findall(r'^VIZ\.(\w+)=', kal, flags=re.M))
    for l in LINKS:
        if l.startswith('viz:'):
            if l[4:] not in viz: GAL.append('kalkulator tak ada: ' + l)
        elif l not in mid | sid: GAL.append('tautan rusak: ' + l)
    GAL.extend('kalkulator tak ada: ' + v for v in VZ - viz)
    GAL.extend('gambar tak dipakai: ' + v for v in set(FIG) - USED)
    for l in re.findall(r"'(g\d+-s\d+)'", kal):
        if l not in sid: GAL.append('tautan kalkulator rusak: ' + l)
    for x in q + [s for c in ks for s in c['steps']]:
        if x['ans'] is None or len(x['opts']) != 4: GAL.append('opsi soal: ' + x['stem'][:70])
    GAL.extend('kartu bab salah: ' + x['m'] for x in k if x['m'] not in mid)
    if len(sid) != sum(len(m['sections']) for m in mods): GAL.append('id seksi ganda')
    data = json.dumps({'id': dict(mods=mods, quiz=q, cards=k, cases=ks)}, ensure_ascii=False)
    for c in '—–':
        for m in re.finditer(c, data): GAL.append('tanda pisah: ' + data[max(0, m.start()-40):m.start()+20])
    if GAL:
        print('\n'.join(GAL)); sys.exit(1)
    data = data.replace('</', '<\\/')
    app = (SRC / 'app.js').read_text(encoding='utf-8').replace('/*KALKULATOR*/', kal)
    css = ''.join((SRC / f).read_text(encoding='utf-8') for f in ('fonts.css', 'style.css', 'tambahan.css'))
    ikon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%231f4e86'/%3E%3Cpath d='M5 17h5l3-9 5 16 3-7h6' fill='none' stroke='%23fff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"
    page = f'''<!DOCTYPE html>
<html lang="id" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Modul Respirasi KFR</title>
<meta name="claude:search" content="Modul belajar respirasi berbahasa Indonesia untuk residen kedokteran fisik dan rehabilitasi: 24 bab, kuis, flashcard, kasus bertahap, dan kalkulator spirometri, gas darah, PPOK, serta tuberkulosis.">
<link rel="icon" href="{ikon}">
<style>{css}</style>
</head>
<body>
{(SRC / 'body.html').read_text(encoding='utf-8')}
<script>const DATA_ALL={data};const IMG={{}};{app}</script>
</body>
</html>
'''
    (ROOT / 'Belajar_Respirasi_Interaktif.html').write_text(page, encoding='utf-8')
    pwa(page)
    kata = sum(len(s['text'].split()) for m in mods for s in m['sections'])
    print(f'{len(mods)} bab, {len(sid)} seksi, {kata} kata, {len(q)} soal, {len(k)} kartu, {len(ks)} kasus, {len(viz)} kalkulator, {len(page)//1024} KB')


if __name__ == '__main__':
    main()
