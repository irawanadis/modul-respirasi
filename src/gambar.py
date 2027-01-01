"""Gambar SVG buatan sendiri; warna mengikuti tema."""
import math
P, D, A, M, T2, BD, S2 = ('var(--c-primary)', 'var(--c-danger)', 'var(--c-accent)', 'var(--c-mech)', 'var(--c-text-2)', 'var(--c-border-strong)', 'var(--c-surface-2)')
FIG = {}


def svg(n, w, h, isi, alt):
    FIG[n] = f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{alt}">{isi}</svg>'


def t(x, y, s, u=13, a='start', w=400, c=None):
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{u}" text-anchor="{a}" font-weight="{w}"' + (f' style="fill:{c}"' if c else '') + f'>{s}</text>'


def jalur(p, c=P, w=2.6, d='', isi='none'):
    return f'<path d="M{" L".join(f"{x:.1f} {y:.1f}" for x, y in p)}" fill="{isi}" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"' + (f' stroke-dasharray="{d}"' if d else '') + '/>'


def garis(x1, y1, x2, y2, c='currentColor', w=1.2, d=''):
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}"' + (f' stroke-dasharray="{d}"' if d else '') + '/>'


def kotak(x, y, w, h, isi=S2, tepi=BD, r=10):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{isi}" stroke="{tepi}" stroke-width="1.3"/>'


def kt(x, y, w, h, baris, isi=S2, tepi=BD, u=13):
    o = kotak(x, y, w, h, isi, tepi); n = len(baris); y0 = y + h / 2 - (n - 1) * 8.5 + 4.5
    return o + ''.join(t(x + w / 2, y0 + k * 17, b, u, 'middle', 700 if k == 0 else 400) for k, b in enumerate(baris))


def panah(x1, y1, x2, y2, lab='', lx=0, ly=0):
    a = math.atan2(y2 - y1, x2 - x1); o = garis(x1, y1, x2, y2, T2, 1.6)
    o += ''.join(garis(x2, y2, x2 - 9 * math.cos(a + s), y2 - 9 * math.sin(a + s), T2, 1.6) for s in (.45, -.45))
    return o + (t(lx, ly, lab, 12, 'middle', 700, 'var(--c-primary)') if lab else '')


# 1 spirogram volume
def _vol():
    Y = lambda v: 300 - v * 45      # v liter, 0..5.8
    p = []
    x = 50
    for k in range(3):
        for i in range(24): p.append((x + k * 42 + i * 1.75, Y(2.3 + .25 - .25 * math.cos(i / 24 * 2 * math.pi))))
    x = 176
    for i in range(31): p.append((x + i * 1.6, Y(2.3 + 3.5 * (1 - math.cos(i / 30 * math.pi)) / 2)))
    for i in range(41): p.append((x + 50 + i * 1.9, Y(5.8 - 4.6 * (1 - math.cos(i / 40 * math.pi)) / 2)))
    for i in range(21): p.append((x + 128 + i * 1.6, Y(1.2 + 1.1 * (1 - math.cos(i / 20 * math.pi)) / 2)))
    o = garis(40, Y(0), 620, Y(0)) + garis(40, Y(5.8), 620, Y(5.8), BD, 1, '4 4') + garis(40, Y(1.2), 620, Y(1.2), BD, 1, '4 4') + garis(40, Y(2.3), 620, Y(2.3), BD, 1, '4 4') + garis(40, Y(2.8), 620, Y(2.8), BD, 1, '4 4')
    o += jalur(p)
    def kur(xx, a, b, s1, s2, c=P):
        return garis(xx, Y(a) - 2, xx, Y(b) + 2, c, 3) + t(xx + 8, (Y(a) + Y(b)) / 2 - 1, s1, 13, w=700) + t(xx + 8, (Y(a) + Y(b)) / 2 + 14, s2, 12, c=T2)
    o += kur(368, 2.8, 5.8, 'IRV', '3.000 mL') + garis(368, Y(2.3) - 2, 368, Y(2.8) + 2, A, 3) + t(376, Y(2.55) + 4, 'TV 500 mL', 12, w=700) + kur(368, 1.2, 2.3, 'ERV', '1.100 mL', M) + kur(368, 0, 1.2, 'RV', '1.200 mL', D)
    o += kur(452, 2.3, 5.8, 'IC', '3.500 mL') + kur(452, 0, 2.3, 'FRC', '2.300 mL', M) + kur(524, 1.2, 5.8, 'VC', '4.600') + kur(584, 0, 5.8, 'TLC', '5.800')
    o += t(36, Y(0) + 4, '0', 11, 'end') + t(36, Y(5.8) + 4, '5,8', 11, 'end') + t(36, Y(2.3) + 4, '2,3', 11, 'end') + t(36, Y(1.2) + 4, '1,2', 11, 'end') + t(40, 22, 'Volume (L)', 12, c=T2) + t(200, 322, 'Waktu', 12, 'middle', c=T2)
    svg('volume', 650, 330, o, 'Spirogram dengan empat volume dan empat kapasitas paru')
_vol()


def eks(vc, pef, bentuk, tlc=None, n=60):
    """titik (volume ekspirasi, aliran)"""
    r = []
    for i in range(n + 1):
        f = i / n
        if f < .12: fl = pef * (f / .12) ** .7
        else: fl = pef * (1 - (f - .12) / .88) ** bentuk
        r.append((f * vc, fl))
    return r


def ins(vc, pif, n=40):
    return [(vc * (1 - i / n), -pif * math.sin(math.pi * i / n)) for i in range(n + 1)]


def _fvn():
    o = ''
    X = lambda v: 50 + v * 48; Y = lambda f: 150 - f * 12.5
    o += garis(50, 20, 50, 270) + garis(50, 150, 340, 150) + jalur([(X(v), Y(f)) for v, f in eks(4.8, 9, 1.05) + ins(4.8, 6)])
    o += t(54, 26, 'Aliran (L/detik)', 12, c=T2) + t(340, 145, 'Volume (L)', 12, 'end', c=T2)
    o += f'<circle cx="{X(4.8*.12):.1f}" cy="{Y(9):.1f}" r="4" fill="{A}"/>' + t(X(.75), Y(9) + 1, 'PEF', 13, w=700) + t(X(2.9), Y(5.6), 'FEF25-75', 12, w=700)
    o += t(X(2.1), Y(2.6), 'ekspirasi', 12, 'middle', c=T2) + t(X(2.4), Y(-3.2), 'inspirasi', 12, 'middle', c=T2) + t(X(4.85), Y(.6), 'RV', 12, w=700) + t(44, 154, 'TLC', 12, 'end', 700)
    X2 = lambda s: 380 + s * 38; Y2 = lambda v: 250 - v * 42
    kv = [(s / 20, 4.8 * (1 - math.exp(-1.75 * s / 20))) for s in range(0, 121)]
    f1 = 4.8 * (1 - math.exp(-1.75))
    o += garis(380, 20, 380, 250) + garis(380, 250, 625, 250) + jalur([(X2(a), Y2(b)) for a, b in kv])
    o += garis(X2(1), 250, X2(1), Y2(f1), A, 1.6, '4 3') + garis(380, Y2(f1), X2(1), Y2(f1), A, 1.6, '4 3') + f'<circle cx="{X2(1):.1f}" cy="{Y2(f1):.1f}" r="4" fill="{A}"/>'
    o += t(X2(1) + 10, Y2(f1) + 16, 'FEV1', 13, w=700) + t(X2(4.1), Y2(4.8) - 8, 'FVC (plateau)', 13, w=700) + t(386, 26, 'Volume (L)', 12, c=T2) + t(625, 284, 'Waktu (detik)', 12, 'end', c=T2)
    o += ''.join(t(X2(k), 266, str(k), 11, 'middle') for k in range(0, 7))
    svg('fvnormal', 640, 292, o, 'Kurva aliran-volume dan volume-waktu normal')
_fvn()


def _pola():
    dat = [('Normal', 4.6, 9, 1.05, 6, 'n'), ('Obstruksi', 3.4, 4.6, 2.6, 4.6, 'o'), ('Restriksi', 2.3, 7.6, .85, 5, 'r'),
           ('Sumbatan tetap', 4.4, 3.6, 0, 3.4, 'f'), ('Ekstratoraks variabel', 4.4, 8.6, 1.05, 2.2, 'e'), ('Intratoraks variabel', 4.4, 3.6, 0, 6, 'i')]
    o = ''
    for k, (nm, vc, pef, b, pif, j) in enumerate(dat):
        ox, oy = 18 + (k % 3) * 210, 10 + (k // 3) * 200
        X = lambda v: ox + 24 + v * 34; Y = lambda f: oy + 104 - f * 8
        o += garis(X(0), Y(9.6), X(0), Y(-7)) + garis(X(0), Y(0), X(5), Y(0))
        nor = [(X(v), Y(f)) for v, f in eks(4.6, 9, 1.05) + ins(4.6, 6)]
        if j != 'n': o += jalur(nor, T2, 1.2, '3 4')
        sh = {'r': 1.1, 'o': 0}.get(j, 0)
        e = eks(vc, pef, b); q = ins(vc, pif)
        if j in 'fi': e = [(v, min(pef, 9 * (1 - max(0, v / vc - .12) / .88) ** 1.05, pef * (v / vc / .1) if v / vc < .1 else 99)) for v, _ in e]
        if j in 'fe': q = [(vc * (1 - i / 40), -min(pif, 6 * math.sin(math.pi * i / 40) * 1.2)) for i in range(41)]
        o += jalur([(X(v + sh), Y(f)) for v, f in e + q], P if j == 'n' else D)
        o += t(X(2.5), oy + 182, nm, 13, 'middle', 700)
    svg('fvpola', 640, 405, o, 'Enam pola kurva aliran-volume dibandingkan dengan normal')
_pola()


def _vt():
    X = lambda s: 60 + s * 72; Y = lambda v: 250 - v * 42
    o = garis(60, 20, 60, 250) + garis(60, 250, 620, 250)
    for vc, k, c, nm, y in ((4.8, 1.75, P, 'Normal: FEV1 naik cepat, plateau dalam beberapa detik', 0), (3.9, .5, D, 'Obstruksi: naik lambat, plateau terlambat, FEV1 kecil', 1), (2.4, 2.2, M, 'Restriksi: bentuk seperti normal, tetapi FVC kecil', 2)):
        f = lambda s: vc * (1 - math.exp(-k * s))
        o += jalur([(X(s / 20), Y(f(s / 20))) for s in range(0, 141)], c) + f'<circle cx="{X(1)}" cy="{Y(f(1)):.1f}" r="4.5" fill="{c}"/>'
        o += garis(220, 196 + y * 17 - 4, 244, 196 + y * 17 - 4, c, 3) + t(250, 196 + y * 17, nm, 12.5)
    o += garis(X(1), 250, X(1), 30, A, 1.3, '4 3') + t(X(1) + 5, 34, '1 detik (FEV1)', 12, w=700) + t(66, 24, 'Volume (L)', 12, c=T2) + t(620, 284, 'Waktu (detik)', 12, 'end', c=T2)
    o += ''.join(t(X(k), 266, str(k), 11, 'middle') for k in range(0, 8))
    svg('vt', 640, 292, o, 'Kurva volume-waktu normal, obstruksi, dan restriksi')
_vt()


def _algo():
    o = kt(230, 8, 180, 46, ['FEV1/FVC', 'di bawah LLN (atau 0,70)?'], 'var(--c-primary-soft)', P)
    o += panah(230, 31, 120, 88, 'tidak', 150, 52) + panah(410, 31, 520, 88, 'ya', 490, 52)
    o += kt(40, 90, 160, 42, ['FVC turun?']) + kt(440, 90, 160, 42, ['Obstruksi', 'FVC ikut turun?'])
    o += panah(80, 132, 60, 180, 'tidak', 44, 160) + panah(150, 132, 210, 180, 'ya', 198, 155)
    o += panah(480, 132, 440, 180, 'tidak', 436, 155) + panah(560, 132, 580, 180, 'ya', 592, 155)
    o += kt(8, 182, 110, 42, ['Normal'], 'var(--c-success-soft)') + kt(140, 182, 140, 42, ['Periksa TLC'])
    o += kt(362, 182, 130, 42, ['Obstruksi', 'murni']) + kt(510, 182, 122, 42, ['Periksa TLC'])
    o += panah(175, 224, 100, 272, 'turun', 108, 246) + panah(240, 224, 270, 272, 'normal', 286, 246) + panah(545, 224, 480, 272, 'normal', 484, 246) + panah(595, 224, 595, 272, 'turun', 618, 246)
    o += kt(20, 274, 150, 42, ['Restriksi'], 'var(--c-warning-soft)') + kt(190, 274, 160, 42, ['Pola nonspesifik', 'atau usaha kurang'])
    o += kt(380, 274, 150, 42, ['Obstruksi dengan', 'air trapping']) + kt(545, 274, 90, 42, ['Campuran'], 'var(--c-warning-soft)')
    o += kt(20, 346, 290, 56, ['DLCO pada restriksi', 'turun: penyakit parenkim (ILD)', 'normal: dinding dada, pleura, otot'], u=12)
    o += kt(330, 346, 305, 56, ['DLCO pada obstruksi', 'turun: emfisema', 'normal: asma, bronkitis kronik'], u=12) + panah(95, 316, 95, 344) + panah(450, 316, 450, 344)
    svg('algo', 642, 410, o, 'Alur membaca spirometri dari rasio, FVC, TLC, lalu DLCO')
_algo()


def _galat():
    N = eks(4.6, 9, 1.05)
    def ekor(e, *tb): return e + list(tb)
    def dip(v0, v1, q): return [(v, f * (q if v0 < v < v1 else 1)) for v, f in N]
    pan = [('1. Inspirasi kurang', [(v * .8 + .9, f * .85) for v, f in N]),
           ('2. Ragu di awal', [(v, f * .25) for v, f in N if v < .5] + [(.55 + v * .88, f * .72) for v, f in N]),
           ('3. Tiupan lemah', eks(4.5, 4, .75)),
           ('4. Batuk detik pertama', [(v, f * (1 - .75 * max(0, math.sin((v - 1.2) * 9)) if 1.2 < v < 2.25 else 1)) for v, f in N]),
           ('5. Berhenti dini', [(v, f) for v, f in N if v < 3.5] + [(3.52, 0)]),
           ('6. Usaha tidak rata', [(v, f * (1 - .55 * math.sin(math.pi * (v - .7) / 1.5)) if .7 < v < 2.2 else f) for v, f in N]),
           ('7. Glotis menutup', [(v, f) for v, f in N if v < 2.9] + [(2.92, 0)]),
           ('8. Corong tersumbat', [(v, min(f, 4.2)) for v, f in N]),
           ('10. Napas tambahan', N + [(4.6 + .6 * i / 10, 1.9 * math.sin(math.pi * i / 10)) for i in range(11)])]
    o = ''
    for k, (nm, e) in enumerate(pan):
        ox, oy = 14 + (k % 3) * 210, 4 + (k // 3) * 138
        X = lambda v: ox + 14 + v * 34; Y = lambda f: oy + 106 - f * 10.2
        o += garis(X(0), Y(9.6), X(0), Y(0)) + garis(X(0), Y(0), X(5.4), Y(0)) + jalur([(X(v), Y(f)) for v, f in N], T2, 1.3, '3 4') + jalur([(X(v), Y(f)) for v, f in e], D) + t(X(2.6), oy + 126, nm, 12.5, 'middle', 700)
    svg('galat', 640, 416, o, 'Bentuk kurva aliran-volume pada sembilan kesalahan manuver')
_galat()


def _galatvt():
    f = lambda s: 4.6 * (1 - math.exp(-1.75 * s)); S = [i / 20 for i in range(121)]
    pan = [('Batuk', [(s, f(s) - (.9 * abs(math.sin((s - .35) * 5.5)) if .35 < s < 2.06 else 0)) for s in S]),
           ('Usaha berubah-ubah', [(s, 2.1 * (1 - math.exp(-2 * s)) + 2.4 / (1 + math.exp(-(s - 2) * 4)) - 2.4 / (1 + math.exp(8))) for s in S]),
           ('Berhenti mendadak', [(s, min(f(s), f(.7))) for s in S if s < 4]),
           ('Mulai lambat', [(s, 4.5 / (1 + math.exp(-(s - 1.3) * 3.2)) - 4.5 / (1 + math.exp(4.16))) for s in S])]
    o = ''
    for k in range(5):
        ox, oy = 14 + (k % 3) * 210, 4 + (k // 3) * 150
        X = lambda s: ox + 14 + s * 29; Y = lambda v: oy + 116 - v * 21
        o += garis(X(0), Y(5), X(0), Y(0)) + garis(X(0), Y(0), X(6.2), Y(0))
        o += jalur([(X(s), Y(f(s))) for s in S], T2, 1.3, '3 4')
        o += jalur([(X(s), Y(v)) for s, v in pan[k][1]], D) if k < 4 else ''.join(jalur([(X(s), Y(f(s) * q)) for s in S], D) for q in (.86, .7, .55))
        o += t(X(3.1), oy + 138, pan[k][0] if k < 4 else 'Usaha tidak konsisten', 12.5, 'middle', 700)
    o += t(448, 196, 'Sumbu tegak: volume', 12, c=T2) + t(448, 216, 'Sumbu datar: waktu', 12, c=T2)
    svg('galatvt', 640, 300, o, 'Lima kesalahan manuver pada kurva volume-waktu')
_galatvt()


def _svc():
    o = ''
    for k, (nm, sisa) in enumerate((('Normal', 0), ('Obstruksi dengan udara terperangkap', 1.1))):
        ox = 14 + k * 318; Y = lambda v: 214 - v * 38
        p = []; x = ox + 54
        def tidal(x):
            return [(x + i * .8, Y(2.1 + .25 - .25 * math.cos(i / 15 * 2 * math.pi))) for i in range(31)]
        def lereng(x, a, b, lebar, e=0):
            h = lambda u: (1 - math.cos(u * math.pi)) / 2 if not e else (1 - math.exp(-4 * u)) / (1 - math.exp(-4))
            return [(x + lebar * i / 30, Y(a + (b - a) * h(i / 30))) for i in range(31)]
        p += tidal(x) + lereng(x + 24, 2.1, 4.8, 18) + lereng(x + 42, 4.8, 0, 62) + lereng(x + 104, 0, 2.1, 14) + tidal(x + 118)
        p += lereng(x + 142, 2.1, 4.8, 16) + lereng(x + 158, 4.8, sisa, 46 + 20 * k, 1)
        if sisa: o += f'<rect x="{x+150}" y="{Y(sisa):.1f}" width="100" height="{sisa*38:.1f}" fill="var(--c-danger-soft)"/>' + t(x + 200, Y(.35), 'terperangkap', 11.5, 'middle', 700, D)
        o += garis(ox + 44, Y(4.8), ox + 304, Y(4.8), BD, 1, '4 4') + garis(ox + 44, Y(0), ox + 304, Y(0), BD, 1, '4 4')
        o += jalur(p)
        o += garis(ox + 12, Y(4.8), ox + 12, Y(0), P, 4) + t(ox + 12, Y(4.8) - 8, 'SVC', 12, 'middle', 700)
        o += garis(ox + 36, Y(4.8), ox + 36, Y(sisa), D if sisa else M, 4) + t(ox + 40, Y(4.8) - 8, 'FVC', 12, 'middle', 700)
        o += t(x + 92, Y(4.8) - 8, 'lambat', 12, 'middle', c=T2) + t(x + 186, Y(4.8) - 8, 'paksa', 12, 'middle', c=T2) + t(ox + 160, 240, nm, 13, 'middle', 700)
    svg('svc', 640, 252, o, 'Kapasitas vital lambat dan paksa pada paru normal dan obstruksi')
_svc()


def sat(p): return 100 / (23400 / (p ** 3 + 150 * p) + 1)


def _odc():
    X = lambda p: 60 + p * 4.9; Y = lambda s: 250 - s * 2.25
    o = garis(60, 20, 60, 250) + garis(60, 250, 615, 250)
    for s, c, d, w in ((1, P, '', 3), (1.25, D, '6 4', 2), (.8, M, '6 4', 2)):
        o += jalur([(X(p), Y(sat(p / s))) for p in range(1, 111)], c, w, d)
    for p, l in ((27, 'P50: 27 mmHg, 50%'), (40, 'vena campuran: 40 mmHg, 75%'), (60, '60 mmHg, 90%'), (100, '100 mmHg, 97%')):
        o += f'<circle cx="{X(p):.1f}" cy="{Y(sat(p)):.1f}" r="5" fill="{A}"/>' + t(X(p) + (10 if p < 100 else -6), Y(sat(p)) + (32 if p in (60, 100) else 18), l, 12, 'start' if p < 100 else 'end', 700)
    o += t(300, 212, 'Geser kanan: asidosis, PaCO2 naik, demam, 2,3-DPG naik', 12, c=D) + t(300, 232, 'Geser kiri: alkalosis, hipotermia, COHb, HbF', 12, c=M)
    o += t(66, 20, 'SaO2 (%)', 12, c=T2) + t(615, 284, 'PaO2 (mmHg)', 12, 'end', c=T2) + ''.join(t(X(k), 266, str(k), 11, 'middle') for k in range(0, 111, 20)) + ''.join(t(54, Y(k) + 4, str(k), 11, 'end') for k in range(0, 101, 25))
    svg('odc', 640, 292, o, 'Kurva disosiasi oksihemoglobin dengan pergeseran kanan dan kiri')
_odc()


def _bga():
    L = [('1', 'Hasil konsisten?', 'H+ = 24 x PCO2 / HCO3'), ('2', 'pH', 'asidemia atau alkalemia'), ('3', 'Gangguan primer', 'yang searah dengan pH'), ('4', 'Kompensasi', 'bandingkan dengan rumus'), ('5', 'Anion gap', 'koreksi albumin'), ('6', 'Delta rasio', 'bila anion gap naik'), ('7', 'Oksigenasi', 'PaO2, A-a, P/F'), ('8', 'Cocokkan klinis', 'cari penyebab dan terapi')]
    o = ''
    for k, (n, a, b) in enumerate(L):
        r, c = divmod(k, 4); c = c if r == 0 else 3 - c
        x, y = 8 + c * 158, 10 + r * 112
        o += kotak(x, y, 146, 76, 'var(--c-primary-soft)' if r == 0 else S2, P if r == 0 else BD) + t(x + 73, y + 20, n, 13, 'middle', 800, 'var(--c-primary)') + t(x + 73, y + 40, a, 13, 'middle', 700) + t(x + 73, y + 58, b, 10.5, 'middle', c=T2)
        if k < 3: o += panah(x + 146, y + 38, x + 157, y + 38)
        elif k == 3: o += panah(x + 73, y + 76, x + 73, y + 110)
        elif k < 7: o += panah(x, y + 38, x - 11, y + 38)
    svg('bga', 640, 206, o, 'Delapan langkah membaca gas darah')
_bga()


def _gamb():
    o = ''; Y = lambda v: 246 - v * 1.5
    for k, (nm, cl, h, ag) in enumerate((('Normal', 104, 24, 12), ('Anion gap tinggi', 104, 12, 24), ('Anion gap normal', 116, 12, 12))):
        x = 30 + k * 208
        o += f'<rect x="{x}" y="{Y(140):.1f}" width="62" height="{210}" fill="var(--c-primary-soft)" stroke="{BD}"/>' + t(x + 31, 150, 'Na', 14, 'middle', 700) + t(x + 31, 168, '140', 12, 'middle')
        y = 0
        for l, v, c in (('Cl', cl, S2), ('HCO3', h, 'var(--c-success-soft)'), ('AG', ag, 'var(--c-danger-soft)')):
            o += f'<rect x="{x+70}" y="{Y(y+v):.1f}" width="86" height="{v*1.5:.1f}" fill="{c}" stroke="{BD}"/>' + t(x + 113, Y(y + v / 2) + 4, f'{l} {v}', 12, 'middle', 700); y += v
        o += t(x + 78, 270, nm, 13, 'middle', 700)
    svg('gambl', 640, 280, o, 'Kolom ion: normal, asidosis anion gap tinggi, dan asidosis anion gap normal')
_gamb()


def _ekg():
    def beat(p, pr, q, r, tt, tw, st=0):
        g = lambda x, m, s: math.exp(-((x - m) / s) ** 2)
        return [(i, p * g(i, 20, 6) - .18 * r * g(i, 20 + pr - q, q * .55) + r * g(i, 20 + pr, q * .6) - .35 * r * g(i, 20 + pr + q * 1.3, q * .6) + tt * g(i, 20 + pr + q * 2 + 30, tw) + st * g(i, 20 + pr + q * 2 + 8, 14)) for i in range(0, 122)]
    pan = [('Normal', 'K 3,5-5,0', beat(9, 24, 4, 62, 15, 11)), ('T tinggi, runcing', 'sekitar 5,5-6,5', beat(8, 24, 4, 60, 44, 6)), ('P datar, PR panjang', 'sekitar 6,5-7,5', beat(2.5, 34, 6, 52, 42, 8)), ('QRS melebar', 'sekitar 7-8', beat(0, 30, 11, 46, 38, 12)), ('Gelombang sinus', 'di atas 8', [(i, 32 * math.sin(i / 122 * 4 * math.pi)) for i in range(122)])]
    o = ''
    for k, (a, b, p) in enumerate(pan):
        x = 4 + k * 127
        o += f'<rect x="{x}" y="8" width="122" height="120" rx="8" fill="{S2}" stroke="{BD}"/>' + jalur([(x + i, 84 - v) for i, v in p], D if k else P, 2.2) + t(x + 61, 148, a, 12, 'middle', 700) + t(x + 61, 165, b, 11, 'middle', c=T2)
    svg('ekgk', 640, 174, o, 'Urutan perubahan EKG pada hiperkalemia')
_ekg()


def _abe():
    o = kt(150, 14, 480, 76, ['Kelompok E', '1 atau lebih eksaserbasi sedang atau berat dalam 12 bulan', 'LABA + LAMA; tambah ICS bila eosinofil 300/µL atau lebih'], 'var(--c-danger-soft)')
    o += kt(150, 98, 234, 92, ['Kelompok A', 'mMRC 0-1 dan CAT di bawah 10', 'satu bronkodilator'], 'var(--c-success-soft)', u=12.5) + kt(396, 98, 234, 92, ['Kelompok B', 'mMRC 2 ke atas atau CAT 10 ke atas', 'LABA + LAMA'], 'var(--c-warning-soft)', u=12.5)
    o += t(138, 48, 'Ada', 13, 'end', 700) + t(138, 66, 'eksaserbasi', 13, 'end') + t(138, 140, 'Tidak ada', 13, 'end', 700) + t(138, 158, 'eksaserbasi', 13, 'end')
    o += t(267, 212, 'Gejala ringan', 13, 'middle', 700) + t(513, 212, 'Gejala berat', 13, 'middle', 700)
    svg('abe', 640, 222, o, 'Kelompok A, B, dan E menurut GOLD 2026')
_abe()


def _cairan():
    X = lambda v: 30 + v * 14
    o = ''
    for x, w, a, b, c in ((0, 28, 'Intrasel 28 L', '2/3 air tubuh; K 130-140, Na 10-20', 'var(--c-primary-soft)'), (28, 14, 'Ekstrasel 14 L', '1/3 air tubuh', 'var(--c-warning-soft)')):
        o += f'<rect x="{X(x)}" y="34" width="{w*14}" height="64" fill="{c}" stroke="{BD}"/>' + t(X(x + w / 2), 62, a, 14, 'middle', 700) + t(X(x + w / 2), 82, b, 12, 'middle', c=T2)
    o += f'<rect x="{X(28)}" y="104" width="147" height="52" fill="{S2}" stroke="{BD}"/><rect x="{X(38.5)}" y="104" width="49" height="52" fill="var(--c-danger-soft)" stroke="{BD}"/>'
    o += t(X(33.2), 126, 'Interstisial', 12, 'middle', 700) + t(X(33.2), 144, '10,5 L', 12, 'middle') + t(X(40.25), 126, 'Plasma', 11, 'middle', 700) + t(X(40.25), 144, '3,5 L', 12, 'middle')
    o += t(30, 24, 'Air tubuh total pria 70 kg: 0,6 x 70 = 42 L', 13, w=700) + t(30, 134, 'Na 135-145 dan Cl 95-105 mEq/L berada terutama di ekstrasel', 12, c=T2)
    svg('cairan', 640, 166, o, 'Pembagian air tubuh ke ruang intrasel, interstisial, dan plasma')
_cairan()
