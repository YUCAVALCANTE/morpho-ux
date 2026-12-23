"""Desenha o jardim de íris em volta do Atelier (img/atelier-jardim.svg).

Uso: python3 ferramentas/gerar_jardim.py
O desenho é ancorado embaixo: o gramado começa 118 px acima da borda, atrás da base do prédio.
"""
import math
import random
from pathlib import Path

L, A = 1720, 900
CHAO = A - 118
rnd = random.Random(7)


def r(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


def iris(x, y, alt, cor, k=1.0, fundo=False):
    """Uma íris: folhas em espada, três pétalas que caem, três que sobem e a barba amarela."""
    alta, baixa, luz = cor
    haste = '#0B6E85' if not fundo else '#6FAFC0'
    folha = '#18A6C5' if not fundo else '#8CC6D2'
    s = f'<g transform="translate({r(x)},{r(y)}) scale({r(k)})">'
    for lado, h, w in ((-1, .74, 8), (1, .62, 7), (-1, .45, 6)):
        s += (f'<path d="M{lado * 2},0Q{lado * w * 1.6},{r(-alt * h * .5)} {lado * w * 2.1},{r(-alt * h)}'
              f'Q{lado * w * .4},{r(-alt * h * .55)} {-lado * 3},0Z" fill="{folha if h < .7 else haste}"/>')
    s += f'<path d="M0,0Q3,{r(-alt * .5)} 0,{r(-alt)}" stroke="{haste}" stroke-width="3" fill="none"/>'
    s += f'<g transform="translate(0,{r(-alt)})">'
    s += f'<path d="M-3,-3C-22,-14 -20,-36 -5,-42C2,-30 2,-14 0,-3ZM3,-3C22,-14 20,-36 5,-42C-2,-30 -2,-14 0,-3Z" fill="{alta}"/>'
    s += f'<path d="M0,-4C-10,-20 -8,-38 0,-47C8,-38 10,-20 0,-4Z" fill="{luz}"/>'
    s += f'<path d="M-1,-6C-18,-12 -36,-2 -33,17C-30,24 -21,23 -17,16C-13,8 -8,0 -1,-1ZM1,-6C18,-12 36,-2 33,17C30,24 21,23 17,16C13,8 8,0 1,-1Z" fill="{baixa}"/>'
    s += f'<path d="M0,-6C-13,0 -14,20 0,31C14,20 13,0 0,-6Z" fill="{alta}"/>'
    s += '<path d="M0,-3L-3,9L0,14L3,9Z" fill="#F2C14E"/><path d="M-9,-4L-19,1L-10,1ZM9,-4L19,1L10,1Z" fill="#F2C14E"/>'
    return s + '</g></g>'


ROXA = ('#5145A8', '#7A6DD0', '#A79DEB')
AZUL = ('#1F62C4', '#4A93E8', '#8FD6E6')
LILAS = ('#8C80E0', '#C9C2F2', '#E6E1FA')
NOITE = ('#2E2570', '#5145A8', '#7A6DD0')


def nuvem(x, y, k, op):
    return (f'<g transform="translate({x},{y}) scale({k})" fill="#FFFEFB" opacity="{op}">'
            '<path d="M-90,0a26,26 0 0 1 34,-24a40,40 0 0 1 74,-8a30,30 0 0 1 48,14a20,20 0 0 1 26,18Z"/></g>')


def morro(base, amp, per, fase, cor):
    d = f'M0,{A}'
    for x in range(0, L + 1, 20):
        d += f'L{x},{r(base - amp * (math.sin(x / per + fase) + .45 * math.sin(x / per * 2.3 + fase * 2)))}'
    return f'<path d="{d}L{L},{A}Z" fill="{cor}"/>'


def cipreste(x, y, h, cor, luz):
    return (f'<path d="M{x},{y}C{r(x - h * .16)},{r(y - h * .1)} {r(x - h * .13)},{r(y - h * .6)} {x},{r(y - h)}'
            f'C{r(x + h * .13)},{r(y - h * .6)} {r(x + h * .16)},{r(y - h * .1)} {x},{y}Z" fill="{cor}"/>'
            f'<path d="M{x},{y}C{r(x + h * .16)},{r(y - h * .1)} {r(x + h * .13)},{r(y - h * .6)} {x},{r(y - h)}Z" fill="{luz}"/>')


s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {L} {A}" width="{L}" height="{A}"><defs>'
     '<linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C4BCF3"/><stop offset=".5" stop-color="#E3DCF8"/>'
     '<stop offset=".82" stop-color="#FCEBDD"/></linearGradient></defs>'
     f'<rect width="{L}" height="{A}" fill="url(#c)"/>')
# o sol nascendo atrás do prédio, em anéis como os da tela de abertura
for raio, op in ((520, .22), (410, .28), (300, .4)):
    s += f'<circle cx="{L / 2}" cy="430" r="{raio}" fill="#FFF7E6" opacity="{op}"/>'
s += nuvem(250, 190, 1.15, .75) + nuvem(1480, 130, 1, .8) + nuvem(90, 420, .8, .6) + nuvem(1650, 380, .9, .6) + nuvem(1230, 60, .7, .55)
s += morro(CHAO - 130, 34, 190, .4, '#D3CCF3') + morro(CHAO - 70, 26, 130, 2.1, '#B9B0EA') + morro(CHAO - 22, 14, 90, 4, '#9C92DC')
for x, h in ((60, 230), (118, 170), (300, 190), (352, 250), (1385, 240), (1440, 180), (1606, 250), (1668, 180), (232, 130), (1540, 140)):
    s += cipreste(x, CHAO + 8, h, '#4F9FB4', '#3A8AA3')
s += f'<rect y="{CHAO}" width="{L}" height="118" fill="#7CC4CF"/><path d="M0,{CHAO + 46}Q430,{CHAO + 26} 860,{CHAO + 44}T1720,{CHAO + 40}V{A}H0Z" fill="#5BB0BF"/>'
# caminho de pedras até a porta da recepção
for k, (dx, dy, w) in enumerate(((0, 50, 34), (-10, 68, 42), (6, 88, 52), (-8, 110, 62))):
    s += f'<ellipse cx="{392 + dx}" cy="{CHAO + dy}" rx="{w}" ry="{r(w * .17)}" fill="{"#F3EFFC" if k % 2 else "#E6E1FA"}"/>'
# canteiros: atrás, dos dois lados do prédio, e na frente, baixinhos
flores = []
for x0, x1 in ((0, 330), (1390, 1720)):
    x = x0 + 14
    while x < x1:
        flores.append((x, CHAO + 40 + rnd.random() * 14, 74 + rnd.random() * 46, rnd.choice((ROXA, AZUL, LILAS, NOITE)), .82))
        x += 30 + rnd.random() * 18
x = 10
while x < L:
    if not 320 < x < 464:
        flores.append((x, A + 6 + rnd.random() * 6, 34 + rnd.random() * 22, rnd.choice((ROXA, AZUL, LILAS, ROXA, NOITE)), .74))
    x += 36 + rnd.random() * 26
for f in sorted(flores, key=lambda f: f[1]):
    s += iris(*f)
s += '</svg>\n'
Path(__file__).resolve().parent.parent.joinpath('img/atelier-jardim.svg').write_text(s)
print(len(s) // 1024, 'KB')
