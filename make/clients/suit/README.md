How the man in the suit was made (only needed to change him).
All source pictures and bodies: Microsoft Rocketbox (MIT), github.com/microsoft/Microsoft-Rocketbox, Assets/Avatars/Professions. No photo of a real client was used.
- build.html (opened by run.cjs, local server on 8123): body of Business_Male_03 + head of Business_Male_04, new wide peak lapels, rounder shapes, stripe numbers per point -> models/suit_body.glb and outline.json. Expects b03.fbx and b04.fbx beside it.
- tex.py CONV_DIR OUT_DIR: the four pictures. Expects b03/b04/b07 colour and normal pictures as png (b07 = Business_Male_07, skin lines).
- Face shape, tan and stripe width: clients/suit.js (shape, m.color, h in STRIPE). Stripe spacing: K in build.html.
