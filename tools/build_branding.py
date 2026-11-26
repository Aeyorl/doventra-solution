import os
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

# Ensure directories exist
os.makedirs('public/branding', exist_ok=True)
os.makedirs('assets/branding', exist_ok=True)

# Colors
ROYAL_BLUE = '#353FA3'
ACCENT_YELLOW = '#F5E65D'
MIDNIGHT_NAVY = '#111827'
WHITE = '#FFFFFF'
LIGHT_BG = '#F8FAFC'

# -------------------------------------------------------------
# 1. Server Rack Mark Vector Definition
# -------------------------------------------------------------
# Base coordinate system for the standalone mark:
# Width = 530, Height = 464
# Top bar: w=410, h=140, rx=42, y=0
# Middle bar: w=530, h=140, rx=42, y=162
# Bottom bar: w=410, h=140, rx=42, y=324
# Indicator dots: cx=92, cy=70, 232, 394, r=24

def get_mark_svg_content(blue_color=ROYAL_BLUE, yellow_color=ACCENT_YELLOW, x_offset=0, y_offset=0, scale=1.0):
    content = f'''<g transform="translate({x_offset}, {y_offset}) scale({scale})">
    <rect x="0" y="0" width="410" height="140" rx="42" fill="{blue_color}"/>
    <circle cx="92" cy="70" r="24" fill="{yellow_color}"/>
    <rect x="0" y="162" width="530" height="140" rx="42" fill="{blue_color}"/>
    <circle cx="92" cy="232" r="24" fill="{yellow_color}"/>
    <rect x="0" y="324" width="410" height="140" rx="42" fill="{blue_color}"/>
    <circle cx="92" cy="394" r="24" fill="{yellow_color}"/>
  </g>'''
    return content

# -------------------------------------------------------------
# 2. Extract Precision Vector Paths for DOVENTRA and SOLUTION
# -------------------------------------------------------------
def extract_text_paths(image_path):
    img = cv2.imread(image_path, cv2.IMREAD_UNCHANGED)
    alpha = img[:, :, 3]
    h, w = alpha.shape
    scale = 4
    large = cv2.resize(alpha, (w * scale, h * scale), interpolation=cv2.INTER_CUBIC)
    _, thresh = cv2.threshold(large, 128, 255, cv2.THRESH_BINARY)
    contours, hierarchy = cv2.findContours(thresh, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_TC89_KCOS)

    def contour_to_svg_d(pts, eps=0.35):
        approx = cv2.approxPolyDP(pts, eps * scale, True)
        coords = (approx.astype(float) / scale).reshape(-1, 2)
        if len(coords) < 3:
            return ''
        d = f'M {coords[0][0]:.2f} {coords[0][1]:.2f} '
        for p in coords[1:]:
            d += f'L {p[0]:.2f} {p[1]:.2f} '
        d += 'Z '
        return d

    dov_d = ''
    sol_d = ''
    # Find bounding box offset of text in crop
    y_indices, x_indices = np.where(alpha > 30)
    x_min, y_min = x_indices.min(), y_indices.min()

    for i in range(len(contours)):
        area = cv2.contourArea(contours[i]) / (scale * scale)
        if area < 5:
            continue
        pts = contours[i]
        cy = pts[:, 0, 1].mean() / scale
        path_str = contour_to_svg_d(pts, eps=0.35)
        if cy < 99:
            dov_d += path_str
        else:
            sol_d += path_str

    return dov_d, sol_d, (x_min, y_min, w, h)

dov_d, sol_d, text_bounds = extract_text_paths('tools/text_crop.png')
print('Extracted DOVENTRA & SOLUTION vector paths successfully.')

# Also extract stacked text paths if needed
img_stacked = cv2.imread('tools/cropped_stacked_raw.png', cv2.IMREAD_UNCHANGED)
alpha_s = img_stacked[:, :, 3]
hs, ws = alpha_s.shape
# Split mark vs text in stacked
# Mark is top part: y < 270
text_crop_s = alpha_s[270:, :]
h_st, w_st = text_crop_s.shape
scale = 4
large_s = cv2.resize(text_crop_s, (w_st * scale, h_st * scale), interpolation=cv2.INTER_CUBIC)
_, thresh_s = cv2.threshold(large_s, 128, 255, cv2.THRESH_BINARY)
contours_s, _ = cv2.findContours(thresh_s, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_TC89_KCOS)

def contour_to_svg_d_s(pts, eps=0.35):
    approx = cv2.approxPolyDP(pts, eps * scale, True)
    coords = (approx.astype(float) / scale).reshape(-1, 2)
    if len(coords) < 3:
        return ''
    d = f'M {coords[0][0]:.2f} {coords[0][1]:.2f} '
    for p in coords[1:]:
        d += f'L {p[0]:.2f} {p[1]:.2f} '
    d += 'Z '
    return d

dov_s_d = ''
sol_s_d = ''
for i in range(len(contours_s)):
    area = cv2.contourArea(contours_s[i]) / (scale * scale)
    if area < 5:
        continue
    pts = contours_s[i]
    cy = pts[:, 0, 1].mean() / scale
    path_str = contour_to_svg_d_s(pts, eps=0.35)
    # DOVENTRA is top half (y < 120), SOLUTION is bottom half
    if cy < 120:
        dov_s_d += path_str
    else:
        sol_s_d += path_str

print('Extracted Stacked DOVENTRA & SOLUTION vector paths.')

# -------------------------------------------------------------
# 3. Build SVG Files
# -------------------------------------------------------------

# A. brand-icon.svg (Standalone server rack symbol)
brand_icon_svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 530 464" width="100%" height="100%" fill="none">
  <!-- Doventra Solution Server Rack Symbol -->
  <rect x="0" y="0" width="410" height="140" rx="42" fill="{ROYAL_BLUE}"/>
  <circle cx="92" cy="70" r="24" fill="{ACCENT_YELLOW}"/>
  <rect x="0" y="162" width="530" height="140" rx="42" fill="{ROYAL_BLUE}"/>
  <circle cx="92" cy="232" r="24" fill="{ACCENT_YELLOW}"/>
  <rect x="0" y="324" width="410" height="140" rx="42" fill="{ROYAL_BLUE}"/>
  <circle cx="92" cy="394" r="24" fill="{ACCENT_YELLOW}"/>
</svg>'''

# B. favicon.svg (with safe padding for browser tabs)
favicon_svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-25 -25 580 514" width="100%" height="100%" fill="none">
  <rect x="0" y="0" width="410" height="140" rx="42" fill="{ROYAL_BLUE}"/>
  <circle cx="92" cy="70" r="24" fill="{ACCENT_YELLOW}"/>
  <rect x="0" y="162" width="530" height="140" rx="42" fill="{ROYAL_BLUE}"/>
  <circle cx="92" cy="232" r="24" fill="{ACCENT_YELLOW}"/>
  <rect x="0" y="324" width="410" height="140" rx="42" fill="{ROYAL_BLUE}"/>
  <circle cx="92" cy="394" r="24" fill="{ACCENT_YELLOW}"/>
</svg>'''

# C. logo-horizontal.svg (Primary header logo, viewBox ~ 940 x 200)
# Mark height: 184 -> scale = 184 / 464 = 0.39655. Mark width = 530 * 0.39655 = 210.17
# Text starts at x = 245
logo_horizontal_svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 890 184" width="100%" height="100%" fill="none">
  <!-- Mark -->
  <g transform="scale(0.39655)">
    <rect x="0" y="0" width="410" height="140" rx="42" fill="{ROYAL_BLUE}"/>
    <circle cx="92" cy="70" r="24" fill="{ACCENT_YELLOW}"/>
    <rect x="0" y="162" width="530" height="140" rx="42" fill="{ROYAL_BLUE}"/>
    <circle cx="92" cy="232" r="24" fill="{ACCENT_YELLOW}"/>
    <rect x="0" y="324" width="410" height="140" rx="42" fill="{ROYAL_BLUE}"/>
    <circle cx="92" cy="394" r="24" fill="{ACCENT_YELLOW}"/>
  </g>
  <!-- DOVENTRA Text -->
  <g transform="translate(250, 0)">
    <path d="{dov_d}" fill="{MIDNIGHT_NAVY}" fill-rule="evenodd"/>
    <path d="{sol_d}" fill="{ROYAL_BLUE}" fill-rule="evenodd"/>
  </g>
</svg>'''

# D. logo-light.svg (For white / light backgrounds, same as logo-horizontal)
logo_light_svg = logo_horizontal_svg

# E. logo-dark.svg (For dark backgrounds: DOVENTRA in pure white, SOLUTION in royal blue or bright contrast)
logo_dark_svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 890 184" width="100%" height="100%" fill="none">
  <!-- Mark -->
  <g transform="scale(0.39655)">
    <rect x="0" y="0" width="410" height="140" rx="42" fill="#4353FF"/>
    <circle cx="92" cy="70" r="24" fill="{ACCENT_YELLOW}"/>
    <rect x="0" y="162" width="530" height="140" rx="42" fill="#4353FF"/>
    <circle cx="92" cy="232" r="24" fill="{ACCENT_YELLOW}"/>
    <rect x="0" y="324" width="410" height="140" rx="42" fill="#4353FF"/>
    <circle cx="92" cy="394" r="24" fill="{ACCENT_YELLOW}"/>
  </g>
  <!-- DOVENTRA Text in pure white -->
  <g transform="translate(250, 0)">
    <path d="{dov_d}" fill="{WHITE}" fill-rule="evenodd"/>
    <path d="{sol_d}" fill="#60A5FA" fill-rule="evenodd"/>
  </g>
</svg>'''

# F. logo-stacked.svg (Centered vertical brand logo)
# Stacked mark: width=280, height=245. Mark scale = 245 / 464 = 0.528. Mark width = 530 * 0.528 = 280.
# Center mark: x = (704 - 280) / 2 = 212
logo_stacked_svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 704 510" width="100%" height="100%" fill="none">
  <!-- Centered Mark -->
  <g transform="translate(212, 0) scale(0.528)">
    <rect x="0" y="0" width="410" height="140" rx="42" fill="{ROYAL_BLUE}"/>
    <circle cx="92" cy="70" r="24" fill="{ACCENT_YELLOW}"/>
    <rect x="0" y="162" width="530" height="140" rx="42" fill="{ROYAL_BLUE}"/>
    <circle cx="92" cy="232" r="24" fill="{ACCENT_YELLOW}"/>
    <rect x="0" y="324" width="410" height="140" rx="42" fill="{ROYAL_BLUE}"/>
    <circle cx="92" cy="394" r="24" fill="{ACCENT_YELLOW}"/>
  </g>
  <!-- Centered Text -->
  <g transform="translate(0, 270)">
    <path d="{dov_s_d}" fill="{MIDNIGHT_NAVY}" fill-rule="evenodd"/>
    <path d="{sol_s_d}" fill="{ROYAL_BLUE}" fill-rule="evenodd"/>
  </g>
</svg>'''

# Write SVGs to public/branding and assets/branding
svgs = {
    'brand-icon.svg': brand_icon_svg,
    'favicon.svg': favicon_svg,
    'logo-horizontal.svg': logo_horizontal_svg,
    'logo-light.svg': logo_light_svg,
    'logo-dark.svg': logo_dark_svg,
    'logo-stacked.svg': logo_stacked_svg
}

for name, content in svgs.items():
    with open(f'public/branding/{name}', 'w', encoding='utf-8') as f:
        f.write(content)
    with open(f'assets/branding/{name}', 'w', encoding='utf-8') as f:
        f.write(content)
    # also write favicon.svg directly to root / public
    if name == 'favicon.svg':
        with open('public/favicon.svg', 'w', encoding='utf-8') as f:
            f.write(content)
        with open('assets/images/favicon.svg', 'w', encoding='utf-8') as f:
            f.write(content)

print('All vector SVG brand assets generated and written successfully.')

# -------------------------------------------------------------
# 4. Generate Raster PNG Fallbacks and App Icons
# -------------------------------------------------------------
# High-resolution horizontal logo PNG
raw_h = Image.open('tools/cropped_logo_raw.png')
raw_h.save('public/branding/logo-horizontal.png')
raw_h.save('assets/branding/logo-horizontal.png')
raw_h.save('assets/images/logo-horizontal.png')
print('Saved logo-horizontal.png')

# Create Mark Image for Favicons & Icons
# Use the high-res cropped mark
raw_mark = Image.open('tools/cropped_mark_raw.png')

def make_square_icon(size, padding_ratio=0.15, bg_color=None):
    img = Image.new('RGBA', (size, size), (255, 255, 255, 0) if bg_color is None else bg_color)
    target_w = int(size * (1 - 2 * padding_ratio))
    target_h = int(target_w * (raw_mark.height / raw_mark.width))
    resized_mark = raw_mark.resize((target_w, target_h), Image.Resampling.LANCZOS)
    x = (size - target_w) // 2
    y = (size - target_h) // 2
    img.paste(resized_mark, (x, y), resized_mark)
    return img

# Favicons
fav16 = make_square_icon(16, padding_ratio=0.08)
fav16.save('public/favicon-16x16.png')
fav16.save('assets/branding/favicon-16x16.png')

fav32 = make_square_icon(32, padding_ratio=0.08)
fav32.save('public/favicon-32x32.png')
fav32.save('assets/branding/favicon-32x32.png')
fav32.save('assets/images/Group_84.png') # overwrite legacy favicon path

# Favicon.ico multi-resolution (16, 32, 48)
fav48 = make_square_icon(48, padding_ratio=0.08)
fav32.save('public/favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48)])
fav32.save('favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48)])
fav32.save('assets/branding/favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48)])

# Apple Touch Icon (180x180, white background with rounded squircle aesthetic)
apple_icon = Image.new('RGBA', (180, 180), (255, 255, 255, 255))
apple_mark = make_square_icon(180, padding_ratio=0.18)
apple_icon.paste(apple_mark, (0, 0), apple_mark)
apple_icon.convert('RGB').save('public/apple-touch-icon.png')
apple_icon.convert('RGB').save('assets/branding/apple-touch-icon.png')

# Android Chrome Icons
chrome192 = make_square_icon(192, padding_ratio=0.12)
chrome192.save('public/android-chrome-192x192.png')
chrome192.save('assets/branding/android-chrome-192x192.png')

chrome512 = make_square_icon(512, padding_ratio=0.12)
chrome512.save('public/android-chrome-512x512.png')
chrome512.save('assets/branding/android-chrome-512x512.png')

# Social Media Open Graph Image (1200 x 630)
og = Image.new('RGB', (1200, 630), '#0F172A') # Elegant Slate Navy background
draw = ImageDraw.Draw(og)

# Subtle background decorative glow
for r in range(400, 0, -20):
    alpha_val = int(12 * (1 - r/400))
    # Royal blue radial halo in center
    draw.ellipse([600-r, 315-r, 600+r, 315+r], outline=None, fill=(53, 63, 163, alpha_val))

# White card / container for the horizontal logo
card_w, card_h = 760, 240
card_x = (1200 - card_w) // 2
card_y = 160
# Draw soft white card with rounded corners
draw.rounded_rectangle([card_x, card_y, card_x + card_w, card_y + card_h], radius=24, fill=(255, 255, 255))

# Paste horizontal logo inside the card
logo_w = int(card_w * 0.82)
logo_h = int(logo_w * (raw_h.height / raw_h.width))
logo_resized = raw_h.resize((logo_w, logo_h), Image.Resampling.LANCZOS)
lx = (1200 - logo_w) // 2
ly = card_y + (card_h - logo_h) // 2
og.paste(logo_resized, (lx, ly), logo_resized)

# Subtitle / Tagline below card
try:
    font = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 30)
    font_sub = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 20)
except Exception:
    font = ImageFont.load_default()
    font_sub = ImageFont.load_default()

tagline = "Enterprise IT Hardware Procurement & Distribution"
draw.text((600, 440), tagline, fill='#FFFFFF', font=font, anchor='mm')

features = "SERVERS  •  WORKSTATIONS  •  STORAGE  •  NETWORKING  •  DATA CENTERS"
draw.text((600, 485), features, fill='#94A3B8', font=font_sub, anchor='mm')

# Bottom accent bar (Royal blue + accent yellow)
draw.rectangle([0, 618, 1200, 630], fill='#353FA3')
draw.rectangle([0, 626, 380, 630], fill='#F5E65D')

og.save('public/branding/og-image.png')
og.save('assets/branding/og-image.png')
print('Generated 1200x630 og-image.png')

# -------------------------------------------------------------
# 5. Generate site.webmanifest
# -------------------------------------------------------------
manifest_content = '''{
  "name": "DoventraSolution | Enterprise IT Hardware & Procurement",
  "short_name": "DoventraSolution",
  "description": "Enterprise IT hardware, servers, workstations, storage and networking solutions for businesses.",
  "icons": [
    {
      "src": "/branding/android-chrome-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/branding/android-chrome-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ],
  "theme_color": "#353FA3",
  "background_color": "#F8FAFC",
  "display": "standalone",
  "start_url": "/"
}
'''
with open('public/site.webmanifest', 'w', encoding='utf-8') as f:
    f.write(manifest_content)
with open('assets/branding/site.webmanifest', 'w', encoding='utf-8') as f:
    f.write(manifest_content)
print('Generated site.webmanifest')
