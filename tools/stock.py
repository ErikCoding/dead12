"""e12e — generator przykładowych grafik produktów (płaskie ujęcia ubrań, SVG 800×1000).
Uruchom:  python3 tools/stock.py   → zapisuje pliki do assets/img/stock/
To tylko podgląd sklepu — prawdziwe zdjęcia produktów podmień w js/products.js (pola img / img2)."""
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img', 'stock')
os.makedirs(OUT, exist_ok=True)


def shade(hexc, f):
    h = hexc.lstrip('#'); r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    if f < 0:
        r, g, b = (int(c * (1 + f)) for c in (r, g, b))
    else:
        r, g, b = (int(c + (255 - c) * f) for c in (r, g, b))
    return f'#{r:02x}{g:02x}{b:02x}'


def svg(body, uid, col):
    dark = shade(col, -0.55)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
<defs>
 <linearGradient id="l{uid}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".07"/><stop offset=".85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
 <linearGradient id="v{uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
 <filter id="n{uid}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
 <filter id="s{uid}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#2b241c" flood-opacity=".16"/></filter>
</defs>
<g filter="url(#s{uid})">{body(col, dark, uid)}</g>
</svg>'''


def fabric(path, col, uid, extra=''):
    """main shape + lighting + grain, clipped to the shape"""
    return f'''<path d="{path}" fill="{col}"/>
<g clip-path="url(#c{uid})"><clipPath id="c{uid}"><path d="{path}"/></clipPath>
 <rect width="800" height="1000" fill="url(#l{uid})"/><rect width="800" height="1000" fill="url(#v{uid})"/>{extra}
 <rect width="800" height="1000" fill="{col}" filter="url(#n{uid})"/></g>'''


def line(d, c, w=2.2, op=.55, dash=None):
    da = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-opacity="{op}" stroke-linecap="round"{da}/>'


def mark(x, y, size, c):
    return f'<text x="{x}" y="{y}" font-family="Helvetica Neue,Helvetica,Arial,sans-serif" font-weight="700" font-size="{size}" letter-spacing="-.5" fill="{c}" text-anchor="middle">e12e</text>'


# ---------------- garments ----------------
TEE = 'M318 168 Q400 226 482 168 L604 204 L716 392 L630 442 L578 352 L580 864 Q400 878 220 864 L222 352 L170 442 L84 392 L196 204 Z'
TEE_B = 'M318 168 Q400 186 482 168 L604 204 L716 392 L630 442 L578 352 L580 864 Q400 878 220 864 L222 352 L170 442 L84 392 L196 204 Z'


def tee(back=False):
    def b(col, dark, uid):
        P = TEE_B if back else TEE
        s = fabric(P, col, uid)
        if not back:
            s += f'<path d="M322 170 Q400 150 478 170 Q400 196 322 170 Z" fill="{dark}" fill-opacity=".55"/>'
            s += line('M318 168 Q400 226 482 168', dark, 12, .28)
            s += line('M326 176 Q400 226 474 176', dark, 1.6, .5, '5 5')
            s += mark(470, 300, 22, dark if col > '#888888' else shade(col, .55))
        else:
            s += line('M318 168 Q400 186 482 168', dark, 12, .28)
        s += line('M198 208 Q236 290 224 352', dark, 1.8, .45)
        s += line('M602 208 Q564 290 576 352', dark, 1.8, .45)
        s += line('M96 404 L176 446', dark, 1.6, .45, '5 5') + line('M704 404 L624 446', dark, 1.6, .45, '5 5')
        s += line('M224 842 Q400 856 576 842', dark, 1.6, .45, '5 5')
        s += line('M300 420 Q320 600 296 780', dark, 1.4, .12) + line('M520 440 Q500 620 512 790', dark, 1.4, .1)
        return s
    return b


LONG = 'M318 168 Q400 226 482 168 L604 204 Q672 390 700 800 L622 818 Q606 590 578 362 L580 864 Q400 878 220 864 L222 362 Q194 590 178 818 L100 800 Q128 390 196 204 Z'


def longsleeve(back=False):
    def b(col, dark, uid):
        P = LONG if not back else LONG.replace('Q400 226 482 168', 'Q400 186 482 168')
        s = fabric(P, col, uid)
        if not back:
            s += f'<path d="M322 170 Q400 150 478 170 Q400 196 322 170 Z" fill="{dark}" fill-opacity=".55"/>'
            s += line('M318 168 Q400 226 482 168', dark, 12, .28)
        else:
            s += line('M318 168 Q400 186 482 168', dark, 12, .28)
        s += line('M198 208 Q236 290 224 362', dark, 1.8, .45) + line('M602 208 Q564 290 576 362', dark, 1.8, .45)
        s += line('M104 760 L182 776', dark, 1.6, .5, '4 4') + line('M696 760 L618 776', dark, 1.6, .5, '4 4')
        s += line('M224 842 Q400 856 576 842', dark, 1.6, .45, '5 5')
        s += line('M150 520 Q170 600 160 700', dark, 1.4, .14) + line('M650 520 Q630 600 640 700', dark, 1.4, .14)
        return s
    return b


HOOD_BODY = 'M300 196 L612 210 Q690 400 712 806 L630 826 Q612 600 584 372 L588 822 L212 822 L216 372 Q188 600 170 826 L88 806 Q110 400 188 210 Z'


def hoodie(back=False):
    def b(col, dark, uid):
        s = ''
        if not back:
            s += f'<path d="M268 236 Q262 112 400 104 Q538 112 532 236 Z" fill="{shade(col, -0.2)}"/>'
        s += fabric(HOOD_BODY, col, uid)
        s += f'<path d="M212 812 L588 812 L590 872 Q400 884 210 872 Z" fill="{shade(col, -0.08)}"/>' + line('M214 822 L586 822', dark, 1.6, .45)
        s += line('M212 832 L588 832', dark, 1, .2) + ''.join(line(f'M{x} 826 L{x} 874', dark, 1.2, .14) for x in range(224, 580, 12))
        s += line('M98 776 L172 794', dark, 1.6, .5, '4 4') + line('M702 776 L628 794', dark, 1.6, .5, '4 4')
        s += line('M190 214 Q232 300 216 372', dark, 1.8, .45) + line('M610 214 Q568 300 584 372', dark, 1.8, .45)
        if not back:
            s += f'<path d="M282 210 Q290 330 400 336 Q510 330 518 210 Q470 250 400 252 Q330 250 282 210 Z" fill="{shade(col, -0.06)}"/>'
            s += f'<path d="M318 214 Q400 300 482 214 Q470 236 400 262 Q330 236 318 214 Z" fill="{dark}" fill-opacity=".6"/>'
            s += line('M282 210 Q290 330 400 336 Q510 330 518 210', dark, 2, .4)
            for x0, x1 in ((378, 372), (422, 428)):
                s += line(f'M{x0} 300 Q{x0 - 2} 380 {x1} 450', shade(col, .45) if col < '#888888' else shade(col, -0.35), 4, .9)
                s += f'<rect x="{x1 - 3}" y="448" width="6" height="18" rx="2" fill="#9a9a9a"/>'
            s += f'<path d="M286 600 L514 600 L552 770 L248 770 Z" fill="{shade(col, -0.04)}"/>'
            s += line('M286 600 L514 600 L552 770 L248 770 Z', dark, 1.8, .4)
            s += line('M294 610 L264 760', dark, 1.4, .35, '4 4') + line('M506 610 L536 760', dark, 1.4, .35, '4 4')
        else:
            s += f'<path d="M262 206 Q250 40 400 34 Q550 40 538 206 Q520 420 400 440 Q280 420 262 206 Z" fill="{shade(col, -0.04)}"/>'
            s += line('M400 40 L400 436', dark, 1.8, .4) + line('M262 206 Q280 420 400 440 Q520 420 538 206', dark, 2, .35)
            s += line('M300 520 Q320 640 300 760', dark, 1.4, .12)
        return s
    return b


def crew(back=False):
    def b(col, dark, uid):
        P = HOOD_BODY.replace('M300 196', 'M318 186 Q400 236 482 186').replace('L612 210', 'L612 210') if not back else HOOD_BODY
        P = 'M318 186 Q400 236 482 186 L612 210 Q690 400 712 806 L630 826 Q612 600 584 372 L588 822 L212 822 L216 372 Q188 600 170 826 L88 806 Q110 400 188 210 Z'
        if back:
            P = P.replace('Q400 236 482 186', 'Q400 200 482 186')
        s = fabric(P, col, uid)
        if not back:
            s += f'<path d="M322 188 Q400 166 478 188 Q400 214 322 188 Z" fill="{dark}" fill-opacity=".5"/>'
            s += line('M318 186 Q400 236 482 186', shade(col, -0.12), 22, .9) + line('M318 186 Q400 236 482 186', dark, 1.4, .35)
            s += line('M350 214 L360 238 M450 214 L440 238', dark, 1.6, .3)
        else:
            s += line('M318 186 Q400 200 482 186', shade(col, -0.12), 20, .9)
        s += f'<path d="M212 812 L588 812 L590 872 Q400 884 210 872 Z" fill="{shade(col, -0.08)}"/>' + line('M214 822 L586 822', dark, 1.6, .45)
        s += ''.join(line(f'M{x} 826 L{x} 874', dark, 1.2, .14) for x in range(224, 580, 12))
        s += line('M98 776 L172 794', dark, 1.6, .5, '4 4') + line('M702 776 L628 794', dark, 1.6, .5, '4 4')
        s += line('M190 214 Q232 300 216 372', dark, 1.8, .45) + line('M610 214 Q568 300 584 372', dark, 1.8, .45)
        if not back:
            s += mark(400, 330, 30, shade(col, -0.35))
        return s
    return b


def pants():
    P = 'M246 128 L554 128 L566 300 Q584 600 590 846 Q526 866 456 852 L412 344 L388 344 L344 852 Q274 866 210 846 Q216 600 234 300 Z'
    def b(col, dark, uid):
        s = fabric(P, col, uid)
        s += f'<path d="M246 128 L554 128 L557 186 L243 186 Z" fill="{shade(col, -0.1)}"/>' + line('M243 186 L557 186', dark, 1.8, .45)
        s += ''.join(line(f'M{x} 132 L{x} 184', dark, 1.1, .14) for x in range(252, 552, 10))
        s += line('M384 186 Q380 230 368 262', '#dedad2', 4, .95) + line('M416 186 Q420 230 432 262', '#dedad2', 4, .95)
        s += f'<path d="M210 806 Q274 826 344 812 L344 852 Q274 866 210 846 Z" fill="{shade(col, -0.1)}"/>'
        s += f'<path d="M456 812 Q526 826 590 806 L590 846 Q526 866 456 852 Z" fill="{shade(col, -0.1)}"/>'
        s += line('M262 196 Q300 240 318 300', dark, 1.6, .4) + line('M538 196 Q500 240 482 300', dark, 1.6, .4)
        s += line('M400 190 L400 344', dark, 1.6, .35, '4 4')
        s += line('M290 420 Q300 600 286 780', dark, 1.4, .12) + line('M510 420 Q500 600 514 780', dark, 1.4, .12)
        return s
    return b


def shorts():
    P = 'M244 250 L556 250 L572 380 Q590 520 604 650 Q520 668 438 656 L410 446 L390 446 L362 656 Q280 668 196 650 Q210 520 228 380 Z'
    def b(col, dark, uid):
        s = fabric(P, col, uid)
        s += f'<path d="M244 250 L556 250 L559 306 L241 306 Z" fill="{shade(col, -0.1)}"/>' + line('M241 306 L559 306', dark, 1.8, .45)
        s += ''.join(line(f'M{x} 254 L{x} 304', dark, 1.1, .14) for x in range(250, 554, 10))
        s += line('M384 306 Q380 346 370 372', '#f3f0ea', 4, .95) + line('M416 306 Q420 346 430 372', '#f3f0ea', 4, .95)
        s += line('M260 318 Q296 356 312 408', dark, 1.6, .4) + line('M540 318 Q504 356 488 408', dark, 1.6, .4)
        s += line('M200 636 Q280 652 362 642', dark, 1.4, .4, '2 6') + line('M438 642 Q520 652 600 636', dark, 1.4, .4, '2 6')
        return s
    return b


def cap():
    def b(col, dark, uid):
        crown = 'M214 560 Q216 300 410 284 Q604 300 606 560 Z'
        brim = 'M196 546 Q410 522 624 546 Q672 640 410 700 Q148 640 196 546 Z'
        s = f'<path d="{brim}" fill="{shade(col, -0.15)}"/>'
        s += line('M222 572 Q410 552 598 572 Q630 630 410 670 Q190 630 222 572', dark, 1.4, .4, '4 4')
        s += fabric(crown, col, uid)
        s += line('M410 286 Q332 400 316 560', dark, 1.8, .4) + line('M410 286 Q488 400 504 560', dark, 1.8, .4)
        s += f'<circle cx="410" cy="288" r="11" fill="{shade(col, -0.2)}"/>'
        for cx, cy in ((300, 360), (520, 360)):
            s += f'<circle cx="{cx}" cy="{cy}" r="5" fill="{dark}" fill-opacity=".6"/>'
        s += mark(410, 480, 40, '#ece8e0' if col < '#888888' else dark)
        return s
    return b


def beanie():
    def b(col, dark, uid):
        P = 'M244 640 L244 400 Q244 196 400 190 Q556 196 556 400 L556 640 Z'
        s = fabric(P, col, uid, ''.join(f'<path d="M{x} 200 L{x} 640" stroke="#000" stroke-opacity=".08" stroke-width="5"/>' for x in range(254, 556, 14)))
        s += f'<path d="M236 500 L564 500 L566 650 Q400 662 234 650 Z" fill="{shade(col, -0.08)}"/>'
        s += ''.join(line(f'M{x} 504 L{x} 652', dark, 3, .18) for x in range(244, 562, 10))
        s += line('M236 500 L564 500', dark, 2, .45)
        s += f'<rect x="368" y="548" width="64" height="40" rx="2" fill="#ece8e0"/>' + mark(400, 575, 16, '#222')
        return s
    return b


def socks():
    def one(dx, dy, rot, c):
        d = shade(c, -0.5)
        P = 'M0 0 L120 0 L120 400 Q122 452 176 462 L262 474 Q306 484 300 532 Q294 574 248 574 L64 568 Q0 562 0 504 Z'
        g = f'<g transform="translate({dx} {dy}) rotate({rot})">'
        g += f'<path d="{P}" fill="{c}"/><path d="{P}" fill="url(#lS)" opacity=".8"/>'
        g += f'<path d="M0 0 L120 0 L120 70 L0 70 Z" fill="{shade(c, -0.07)}"/>' + ''.join(f'<path d="M{x} 4 L{x} 68" stroke="{d}" stroke-opacity=".2" stroke-width="2"/>' for x in range(8, 118, 9))
        g += f'<path d="M180 466 Q160 520 190 572" fill="none" stroke="{d}" stroke-opacity=".35" stroke-width="2" stroke-dasharray="4 4"/>'
        g += f'<path d="M0 460 Q60 470 70 566" fill="none" stroke="{d}" stroke-opacity=".3" stroke-width="2" stroke-dasharray="4 4"/>'
        return g + '</g>'
    def b(col, dark, uid):
        s = '<defs><linearGradient id="lS" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs>'
        s += one(180, 230, -6, '#1d1d1d') + one(300, 210, 0, '#9d9d9a') + one(420, 200, 6, '#efede8')
        return s
    return b


def tote():
    def b(col, dark, uid):
        s = line('M292 392 C292 120 412 120 412 392', shade(col, -0.12), 30, 1) + line('M388 392 C388 120 508 120 508 392', shade(col, -0.18), 30, 1)
        s += line('M292 392 C292 120 412 120 412 392', dark, 1.4, .35, '4 4') + line('M388 392 C388 120 508 120 508 392', dark, 1.4, .35, '4 4')
        P = 'M216 380 L584 380 L598 884 L202 884 Z'
        s += fabric(P, col, uid)
        s += f'<path d="M216 380 L584 380 L585 420 L215 420 Z" fill="{shade(col, -0.06)}"/>' + line('M215 420 L585 420', dark, 1.4, .4, '4 4')
        for x in (292, 412, 388, 508):
            s += f'<rect x="{x - 15}" y="384" width="30" height="34" fill="none" stroke="{dark}" stroke-opacity=".35" stroke-width="1.6"/>'
        s += mark(400, 660, 56, '#1f1f1f')
        s += line('M300 480 Q320 640 296 840', dark, 1.4, .1)
        return s
    return b


ITEMS = {
    'tee-bone': (tee(), '#e7e1d5'), 'tee-bone-b': (tee(True), '#e7e1d5'),
    'tee-black': (tee(), '#1e1e1e'), 'tee-black-b': (tee(True), '#1e1e1e'),
    'long-grey': (longsleeve(), '#8b8d89'), 'long-grey-b': (longsleeve(True), '#8b8d89'),
    'hoodie-sand': (hoodie(), '#c9bca3'), 'hoodie-sand-b': (hoodie(True), '#c9bca3'),
    'hoodie-black': (hoodie(), '#232323'), 'hoodie-black-b': (hoodie(True), '#232323'),
    'crew-olive': (crew(), '#6c6a4e'), 'crew-olive-b': (crew(True), '#6c6a4e'),
    'pants-charcoal': (pants(), '#3b3b3c'),
    'shorts-sand': (shorts(), '#bdb19b'),
    'cap-black': (cap(), '#1f1f1f'),
    'beanie-rust': (beanie(), '#9a4b2f'),
    'socks': (socks(), '#cccccc'),
    'tote': (tote(), '#e4dccb'),
}

for name, (fn, col) in ITEMS.items():
    uid = name.replace('-', '')
    with open(os.path.join(OUT, name + '.svg'), 'w') as f:
        f.write(svg(fn, uid, col))
print('ok', len(ITEMS), 'plików w', os.path.normpath(OUT))
