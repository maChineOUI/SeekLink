"""生成公开版 demo 的占位形象（原创、可随代码以 MIT 开源）。

两只栖灵画成「从杯中探出的灵」：青璃是青花杯里的蓝色灵，绵绵是黑釉杯里的墨色灵。
七种表情与完整版一一对应：neutral happy surprised love dizzy sleep squint。

用法：python3 make_placeholders.py <输出目录>，会写出 qingli/、mianmian/、misc/ 三个文件夹。
"""
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

SS = 2  # 超采样倍数，画完再缩小，边缘更平滑
FACES = ['neutral', 'happy', 'surprised', 'love', 'dizzy', 'sleep', 'squint']
SPIRITS = {
    'qingli': dict(body='#5B7FE6', belly='#DDE6FF', line='#1F3F8F', cup='#F4F7FB', cup_line='#1F3F8F', pattern='#2E55B8'),
    'mianmian': dict(body='#3C3F48', belly='#C9CDD6', line='#17181C', cup='#2A2C32', cup_line='#111214', pattern='#AEB4BF'),
}


def bezier(p0, p1, p2, p3, n=40):
    return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d
                  for a, b, c, d in zip(p0, p1, p2, p3)) for t in (i / n for i in range(n + 1))]


def spirit_outline(cx, top, w, h):
    """水滴形的灵，顶上一缕向右卷起的灵气。"""
    l, r, b = cx - w / 2, cx + w / 2, top + h
    pts = []
    pts += bezier((cx + w * .08, top), (cx + w * .45, top - h * .02), (r + w * .05, top + h * .35), (r, top + h * .62))
    pts += bezier((r, top + h * .62), (r - w * .02, b), (l + w * .02, b), (l, top + h * .62))
    pts += bezier((l, top + h * .62), (l - w * .05, top + h * .3), (cx - w * .3, top + h * .02), (cx - w * .05, top + h * .02))
    pts += bezier((cx - w * .05, top + h * .02), (cx - w * .02, top - h * .12), (cx + w * .2, top - h * .16), (cx + w * .2, top - h * .07))
    pts += bezier((cx + w * .2, top - h * .07), (cx + w * .2, top - h * .02), (cx + w * .12, top - h * .01), (cx + w * .08, top))
    return pts


def eyes(d, face, ex, ey, r, ink):
    lw = int(r * .45)
    for sx in (-1, 1):
        x = ex[0] if sx < 0 else ex[1]
        if face == 'neutral':
            d.ellipse((x - r * .55, ey - r * .8, x + r * .55, ey + r * .8), fill=ink)
            d.ellipse((x - r * .1, ey - r * .55, x + r * .25, ey - r * .15), fill='white')
        elif face == 'happy':
            d.arc((x - r, ey - r * .6, x + r, ey + r * 1.2), 200, 340, fill=ink, width=lw)
        elif face == 'surprised':
            d.ellipse((x - r * .85, ey - r * 1.1, x + r * .85, ey + r * 1.1), fill=ink)
            d.ellipse((x - r * .2, ey - r * .8, x + r * .35, ey - r * .25), fill='white')
        elif face == 'love':
            s = r * 1.05
            d.ellipse((x - s, ey - s * .7, x, ey + s * .3), fill='#E2557A')
            d.ellipse((x, ey - s * .7, x + s, ey + s * .3), fill='#E2557A')
            d.polygon([(x - s * .98, ey - s * .05), (x + s * .98, ey - s * .05), (x, ey + s * 1.05)], fill='#E2557A')
        elif face == 'dizzy':
            pts = [(x + math.cos(t) * r * t / 12, ey + math.sin(t) * r * t / 12) for t in [i * .25 for i in range(48)]]
            d.line(pts, fill=ink, width=int(lw * .7), joint='curve')
        elif face == 'sleep':
            d.arc((x - r, ey - r * 1.1, x + r, ey + r * .5), 20, 160, fill=ink, width=lw)
        elif face == 'squint':
            k = -sx
            d.line([(x - r * .8 * k, ey - r * .7), (x + r * .6 * k, ey), (x - r * .8 * k, ey + r * .7)], fill=ink, width=lw, joint='curve')


def mouth(d, face, mx, my, r, ink):
    lw = int(r * .32)
    if face in ('happy', 'love'):
        d.chord((mx - r, my - r * .6, mx + r, my + r * 1.1), 0, 180, fill='#7A2E3A')
    elif face == 'surprised':
        d.ellipse((mx - r * .45, my - r * .3, mx + r * .45, my + r * .8), fill='#7A2E3A')
    elif face == 'dizzy':
        d.line([(mx - r, my), (mx - r * .5, my - r * .3), (mx, my), (mx + r * .5, my - r * .3), (mx + r, my)], fill=ink, width=lw, joint='curve')
    elif face == 'sleep':
        d.ellipse((mx - r * .25, my - r * .1, mx + r * .25, my + r * .35), fill=ink)
    else:
        d.arc((mx - r * .6, my - r * .8, mx + r * .6, my + r * .3), 30, 150, fill=ink, width=lw)


def spirit(name, face, size=(600, 800)):
    c = SPIRITS[name]
    W, H = size[0] * SS, size[1] * SS
    im = Image.new('RGBA', (W, H))
    d = ImageDraw.Draw(im)
    cx = W / 2
    # 身体
    body = spirit_outline(cx, H * .12, W * .74, H * .68)
    d.polygon(body, fill=c['body'])
    d.line(body + [body[0]], fill=c['line'], width=10 * SS, joint='curve')
    d.ellipse((cx - W * .2, H * .46, cx + W * .2, H * .76), fill=c['belly'])
    # 五官
    ink = '#1B1D24'
    r = W * .045
    eyes(d, face, (cx - W * .13, cx + W * .13), H * .38, r, ink)
    mouth(d, face, cx, H * .47, r * .9, ink)
    for sx in (-1, 1):
        d.ellipse((cx + sx * W * .22 - r, H * .43, cx + sx * W * .22 + r, H * .43 + r * 1.2), fill=(255, 150, 160, 110))
    # 杯（器）
    top, bot = H * .74, H * .97
    cup = [(cx - W * .4, top), (cx + W * .4, top), (cx + W * .3, bot), (cx - W * .3, bot)]
    d.polygon(cup, fill=c['cup'])
    d.line(cup + [cup[0]], fill=c['cup_line'], width=9 * SS, joint='curve')
    d.ellipse((cx - W * .4, top - H * .025, cx + W * .4, top + H * .025), fill=c['cup'], outline=c['cup_line'], width=9 * SS)
    for i in range(5):  # 杯身一圈小水波纹
        x = cx - W * .26 + i * W * .13
        d.arc((x - W * .05, H * .82, x + W * .05, H * .88), 200, 340, fill=c['pattern'], width=5 * SS)
    if name == 'mianmian':  # 绵绵：一枚银色发饰
        d.polygon([(cx - W * .2, H * .16), (cx - W * .15, H * .2), (cx - W * .2, H * .24), (cx - W * .25, H * .2)],
                  fill='#D9DDE4', outline='#17181C')
    return im.resize(size, Image.LANCZOS)


def dog_avatar(size=320):
    S = size * SS
    im = Image.new('RGBA', (S, S))
    d = ImageDraw.Draw(im)
    d.ellipse((0, 0, S, S), fill='#F6EBDD', outline='white', width=12 * SS)
    d.ellipse((S * .08, S * .25, S * .32, S * .72), fill='#9C6B45')  # 耷拉的耳朵
    d.ellipse((S * .68, S * .25, S * .92, S * .72), fill='#9C6B45')
    d.ellipse((S * .2, S * .2, S * .8, S * .85), fill='#E2B887')
    d.ellipse((S * .34, S * .55, S * .66, S * .82), fill='#F8E6CC')
    for x in (.38, .62):
        d.ellipse((S * x - S * .035, S * .45 - S * .045, S * x + S * .035, S * .45 + S * .045), fill='#2B2220')
    d.ellipse((S * .45, S * .58, S * .55, S * .65), fill='#5A3A2A')
    d.arc((S * .42, S * .6, S * .58, S * .74), 20, 160, fill='#5A3A2A', width=4 * SS)
    return im.resize((size, size), Image.LANCZOS)


def cat(d, cx, cy, s):
    d.ellipse((cx - s, cy - s * .8, cx + s, cy + s), fill='#F2B66D')
    d.polygon([(cx - s * .75, cy - s * .55), (cx - s * .5, cy - s * 1.05), (cx - s * .2, cy - s * .75)], fill='#F2B66D')
    d.polygon([(cx + s * .75, cy - s * .55), (cx + s * .5, cy - s * 1.05), (cx + s * .2, cy - s * .75)], fill='#F2B66D')
    d.ellipse((cx - s * .55, cy - s * .05, cx + s * .55, cy + s * .95), fill='#FFF4E6')
    for x in (-.3, .3):
        d.ellipse((cx + s * x - s * .09, cy - s * .38, cx + s * x + s * .09, cy - s * .2), fill='#3C6BB0')
    for k in (-1, 0, 1):
        d.line([(cx + k * s * .25, cy - s * .78), (cx + k * s * .2, cy - s * .58)], fill='#D98F3E', width=int(s * .06))


def photo(qingli_happy, size=800):
    S = size * SS
    im = Image.new('RGB', (S, S), '#F4E7D6')
    d = ImageDraw.Draw(im)
    for i in range(S):  # 墙面暖色渐变
        t = i / S
        d.line([(0, i), (S, i)], fill=(int(244 - 20 * t), int(231 - 30 * t), int(214 - 40 * t)))
    d.rounded_rectangle((S * .04, S * .55, S * .96, S * 1.05), radius=S * .08, fill='#E8D2B8')
    d.rounded_rectangle((S * .72, S * .14, S * .92, S * .3), radius=S * .02, fill='#BFC8E6')  # 远处屏幕的光
    q = qingli_happy.resize((int(S * .34), int(S * .34 * 4 / 3)))
    im.paste(q, (int(S * .04), int(S * .3)), q)
    cat(d, S * .52, S * .7, S * .16)
    dog = dog_avatar(int(size * .32)).resize((int(S * .3), int(S * .3)))
    im.paste(dog, (int(S * .66), int(S * .46)), dog)
    return im.resize((size, size), Image.LANCZOS)


def plush(size=1024):
    S = size * SS
    im = Image.new('RGB', (S, S))
    d = ImageDraw.Draw(im)
    for i in range(S):
        t = i / S
        d.line([(0, i), (S, i)], fill=(int(232 - 40 * t), int(206 - 50 * t), int(170 - 60 * t)))
    d.rectangle((0, S * .62, S, S), fill='#B98A5E')  # 木桌
    d.rectangle((0, S * .62, S, S * .63), fill='#A27548')
    toy = spirit('qingli', 'happy', (int(S * .32), int(S * .32 * 4 / 3))).filter(ImageFilter.GaussianBlur(1.2 * SS))
    im.paste(toy, (int(S * .46), int(S * .22)), toy)
    # 一只手从右边轻轻搭在她头上
    d.rounded_rectangle((S * .8, S * .22, S * 1.1, S * .33), radius=S * .055, fill='#D8C3A5')
    d.rounded_rectangle((S * .6, S * .235, S * .84, S * .295), radius=S * .03, fill='#F0C7A6')
    return im.resize((size, size), Image.LANCZOS)


def main(out):
    for name in SPIRITS:
        os.makedirs(os.path.join(out, name), exist_ok=True)
        for f in FACES:
            spirit(name, f).save(os.path.join(out, name, f + '.png'), optimize=True)
    os.makedirs(os.path.join(out, 'misc'), exist_ok=True)
    dog_avatar().save(os.path.join(out, 'misc', 'zhifou.png'), optimize=True)
    photo(spirit('qingli', 'happy')).save(os.path.join(out, 'misc', 'photo.jpg'), quality=88)
    plush().save(os.path.join(out, 'misc', 'plush.jpg'), quality=88)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'assets')
