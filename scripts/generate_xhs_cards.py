from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "outputs" / "xhs_cards_charging_demo"
WIDTH, HEIGHT = 1080, 1440

FONT_DIR = Path("C:/Windows/Fonts")
FONT_REGULAR = FONT_DIR / "msyh.ttc"
FONT_BOLD = FONT_DIR / "msyhbd.ttc"


def font(size, bold=False):
    path = FONT_BOLD if bold and FONT_BOLD.exists() else FONT_REGULAR
    return ImageFont.truetype(str(path), size)


def text_width(draw, text, fnt):
    box = draw.textbbox((0, 0), text, font=fnt)
    return box[2] - box[0]


def wrap_text(draw, text, fnt, max_width):
    lines = []
    for paragraph in text.split("\n"):
        if not paragraph:
            lines.append("")
            continue
        current = ""
        for ch in paragraph:
            trial = current + ch
            if text_width(draw, trial, fnt) <= max_width:
                current = trial
            else:
                if current:
                    lines.append(current)
                current = ch
        if current:
            lines.append(current)
    return lines


def rounded_rect(draw, xy, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)


def soft_shadow(base, xy, radius=34, offset=(0, 12), blur=22, alpha=34):
    shadow = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(shadow)
    x1, y1, x2, y2 = xy
    shifted = (x1 + offset[0], y1 + offset[1], x2 + offset[0], y2 + offset[1])
    d.rounded_rectangle(shifted, radius=radius, fill=(15, 23, 42, alpha))
    shadow = shadow.filter(ImageFilter.GaussianBlur(blur))
    base.alpha_composite(shadow)


def draw_blob(draw, center, radius, fill):
    x, y = center
    draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=fill)


def draw_header(draw, index, total):
    small = font(28)
    draw.text((72, 60), "我的第一个 Demo 复盘", fill="#64748b", font=small)
    draw.text((WIDTH - 154, 60), f"{index:02d}/{total:02d}", fill="#94a3b8", font=small)


def draw_title(draw, title, y=134, size=66):
    title_font = font(size, True)
    for line in wrap_text(draw, title, title_font, WIDTH - 144):
        draw.text((72, y), line, fill="#172033", font=title_font)
        y += size + 18
    return y


def draw_card(base, xy, title, body_lines, accent="#0f766e"):
    draw = ImageDraw.Draw(base)
    soft_shadow(base, xy)
    rounded_rect(draw, xy, 34, "#ffffff", "#dbe4ee", 2)
    x1, y1, x2, _ = xy
    draw.rounded_rectangle((x1 + 34, y1 + 34, x1 + 98, y1 + 98), radius=20, fill=accent)
    draw.text((x1 + 54, y1 + 48), "✓", fill="#ffffff", font=font(34, True))
    draw.text((x1 + 122, y1 + 38), title, fill="#172033", font=font(42, True))
    y = y1 + 128
    body_font = font(34)
    for line in body_lines:
        wrapped = wrap_text(draw, line, body_font, x2 - x1 - 96)
        for part in wrapped:
            draw.text((x1 + 48, y), part, fill="#475569", font=body_font)
            y += 52
        y += 18


def draw_flow(draw, items, y, start_x=86):
    x = start_x
    box_w = 170
    box_h = 96
    colors = ["#dff7ef", "#e0f2fe", "#fff3d6", "#fee2e2", "#e2e8f0"]
    for i, item in enumerate(items):
        fill = colors[i % len(colors)]
        rounded_rect(draw, (x, y, x + box_w, y + box_h), 24, fill, "#dbe4ee", 2)
        draw.text((x + 36, y + 28), item, fill="#172033", font=font(30, True))
        if i < len(items) - 1:
            draw.line((x + box_w + 14, y + box_h / 2, x + box_w + 58, y + box_h / 2), fill="#94a3b8", width=5)
            draw.polygon(
                [
                    (x + box_w + 58, y + box_h / 2),
                    (x + box_w + 42, y + box_h / 2 - 12),
                    (x + box_w + 42, y + box_h / 2 + 12),
                ],
                fill="#94a3b8",
            )
        x += box_w + 76


def base_canvas():
    img = Image.new("RGBA", (WIDTH, HEIGHT), "#f6f9fc")
    draw = ImageDraw.Draw(img)
    draw_blob(draw, (990, 132), 180, "#dff7ef")
    draw_blob(draw, (76, 1250), 220, "#e0f2fe")
    draw_blob(draw, (1012, 1232), 150, "#fff3d6")
    return img


def cover():
    img = base_canvas()
    draw = ImageDraw.Draw(img)
    draw.text((72, 92), "从需求到上线", fill="#0f766e", font=font(34, True))
    y = 220
    for line in ["我的第一个", "充电站收益", "测算 Demo"]:
        draw.text((72, y), line, fill="#172033", font=font(92, True))
        y += 116
    rounded_rect(draw, (72, 700, 1008, 930), 38, "#ffffff", "#dbe4ee", 2)
    draw.text((118, 748), "用 React + Tailwind + Recharts", fill="#0f766e", font=font(42, True))
    draw.text((118, 820), "做了一个 B 端新能源测算工具", fill="#475569", font=font(38))
    draw_flow(draw, ["想法", "公式", "界面", "验证"], 1048)
    draw.text((72, 1300), "适合：想做第一个 AI 辅助产品 Demo 的人", fill="#64748b", font=font(32))
    return img


CARDS = [
    {
        "title": "01 先把需求说清楚",
        "flow": ["用户", "问题", "清单", "范围"],
        "body": [
            "目标用户：充电站投资人、运营商、新能源售前。",
            "核心问题：快速判断收入、成本、利润和回本周期。",
            "我先把输入项、输出项、图表和结论都列成清单。"
        ],
        "accent": "#0f766e",
    },
    {
        "title": "02 公式口径先对齐",
        "flow": ["桩数", "功率", "小时", "利用率"],
        "body": [
            "日充电量 = 桩数 × 单桩功率 × 运营小时 × 利用率。",
            "这里的利用率，是运营时段内的平均功率利用率。",
            "回收期 =（设备投资 + 施工投资）÷ 年净利润。"
        ],
        "accent": "#0ea5e9",
    },
    {
        "title": "03 让结果实时变化",
        "flow": ["输入", "计算", "刷新", "结果"],
        "body": [
            "参数放在本地 state，不需要登录，也不需要后端。",
            "每次输入变化，收入、成本、利润、回本周期同步刷新。",
            "核心卡片只保留 4 个：日收入、月收入、年净利、回收期。"
        ],
        "accent": "#f59e0b",
    },
    {
        "title": "04 图表负责讲清楚",
        "flow": ["收入", "成本", "利润", "现金流"],
        "body": [
            "收入构成：电费收入 + 服务费收入。",
            "成本构成：用电成本、场地租金、运维、其他成本。",
            "年度现金流：看第几年累计现金流转正。"
        ],
        "accent": "#ef4444",
    },
    {
        "title": "05 做完一定要验证",
        "flow": ["构建", "访问", "核对", "发布"],
        "body": [
            "我检查了输入范围、金额 2 位小数、公式结果和页面运行。",
            "构建通过后，再打开本地地址确认页面能访问。",
            "第一个 Demo 不追求大而全，先保证闭环可用。"
        ],
        "accent": "#475569",
    },
]


def content_card(card, index, total):
    img = base_canvas()
    draw = ImageDraw.Draw(img)
    draw_header(draw, index, total)
    y = draw_title(draw, card["title"], 150, 64)
    draw_flow(draw, card["flow"], y + 50)
    card_y = y + 238
    draw_card(img, (72, card_y, 1008, 960), "这一页的重点", card["body"], card["accent"])
    rounded_rect(draw, (72, 1036, 1008, 1214), 34, "#ffffff", "#dbe4ee", 2)
    draw.text((118, 1082), "一句话总结", fill=card["accent"], font=font(38, True))
    draw.text((118, 1142), "第一个 Demo 的目标不是完美，而是把真实问题跑通。", fill="#475569", font=font(32))
    draw.text((72, 1322), "做工具型 Demo：先算准，再做美。", fill="#64748b", font=font(30))
    return img


def save_all():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    images = [cover()]
    total = len(CARDS) + 1
    for i, card in enumerate(CARDS, start=2):
        images.append(content_card(card, i, total))

    for idx, img in enumerate(images, start=1):
        path = OUT_DIR / f"card_{idx:02d}.png"
        img.convert("RGB").save(path, quality=95)


if __name__ == "__main__":
    save_all()
    print(OUT_DIR)
