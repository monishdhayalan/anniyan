---
name: codexcli-image
description: Use when I ask for an image to be made with Codex (or "with Codex CLI"), or to generate an image, texture, icon, concept, or character/prop sheet and save or use it in this project. Runs `codex exec` through a helper script that saves the PNG where asked and writes a JSON sidecar with the prompt. Makes textures and icons game-ready (seamless, power-of-two, clean alpha). Attaches style references when I give them. No browser needed.
---

## Generate images with Codex CLI

This uses my ChatGPT subscription through the **Codex CLI** (`codex`, logged in with ChatGPT). Codex's built-in image tool (`gpt-image-2`) makes the image and Codex saves it to the path in the prompt. There's no API key involved, so don't suggest a script that calls the OpenAI API unless I ask. Images count against my Codex usage limits.

Everything here was tested on 2026-12-11 with `codex-cli 0.177.1`. The Codex model stays at the `high` reasoning effort set in my Codex config. Don't lower it unless I ask.

Files in this folder:
- `codex-image.ps1`: runs Codex, makes sure every file lands under the requested name, and writes `<name>.json` next to each PNG.
- `texture-prep.py`: checks seams and alpha, repairs seams, resizes to power-of-two sizes, cleans alpha.
- `style.md`: the project style guide. The helper adds it to every prompt. While it holds only headings and comments, nothing is added.

Run every command with the **PowerShell** tool and `timeout: 600000`. If `codex` is not on the session's PATH, the helper falls back to `%LOCALAPPDATA%\Programs\OpenAI\Codex\bin\codex.exe`; for the check below use that full path. A run takes 60 to 100 s per image.

### 1) Check Codex is ready (once per session)

```powershell
codex --version; codex login status
```

`login status` should say `Logged in using ChatGPT`. If it doesn't, ask me to run `codex login` in a terminal myself. **Never type my password or a verification code.**

### 2) Pick the destination and names

- If I named a place, use it.
- If I didn't, use `E:\anniyan\Website\GeneratedImages\`. Raw Codex PNGs stay there as the masters; the website only uses optimised copies (WebP) under `public\assets\`, never the raw PNGs.
- Pick short kebab-case filenames that aren't in the folder yet.

Saving needs my OK. If my request already says to make, save or use the image, that counts as the OK. Otherwise ask first.

### 3) Write the prompt

Follow these points, from OpenAI's image-generation guidance plus what worked in testing:

- **Write it as a short spec, not adjectives.** One to three sentences that cover the asset's **purpose** (UI icon, ground texture, concept art, reference sheet), the **subject**, the **setting/background**, the **composition/view**, the **style**, the **lighting** stated concretely (for example "low sun from the right, warm rim light", not "beautiful lighting"), and the **aspect ratio** ("square format", "16:9 landscape", "9:16 portrait").
- **Say what must not appear**, for example "no text, no border, no shadow, no people, no logos".
- **Repeat anything that must stay fixed**, especially in edits and sheets: "keep X identical in every view".
- **For text in the image**, put the exact words in quotes and give the case, font style, colour and placement, then add "no other text". Check the spelling in the result. Finish final UI typography in HTML/CSS on the website, not in the image.
- **Use original designs.** Don't ask for a copy of a real brand, product, artist's work or a real person.
- **Change one thing at a time** when iterating. Changing several at once makes the image drift.

Templates for this project. Fill in the angle brackets.

| Asset | Prompt |
|---|---|
| Tileable texture | `Generate an image: seamless tileable texture of <material>, viewed straight down, flat even lighting, no shadows, no perspective, no objects cut off at the edges, square format. The left edge must continue into the right edge and the top into the bottom.` |
| UI icon (transparent) | `Generate an image: game UI inventory icon of <object>, centered, three-quarter view, <style> with a dark outline, square format. Transparent background (real alpha channel), no shadow, no scene, no text, no border.` |
| Prop / concept art | `Generate an image: <prop or location>, <setting/background>, <view>, <lighting>, <style>, <aspect ratio>. No text, no logos.` |
| Character sheet | `Generate an image: character reference sheet for a game. Subject: <who, build, face, clothes, colours>. Show <him/her/them> full body in three views left to right: front, side, back, standing in a neutral A-pose, all at the same scale and height, on a plain light grey background, even studio lighting. Keep face, outfit, colours and proportions identical in every view. No text, no labels. 16:9 landscape.` |
| Prop sheet | `Generate an image: prop reference sheet. Subject: <prop>. Show it in four views left to right: front, side, back, three-quarter, all at the same scale, on a plain light grey background, even lighting. Keep the design, colours and wear identical in every view. No text, no labels. 16:9 landscape.` |
| Variations | `Generate <N> different design variations of a game prop: <prop>, isolated on a plain light grey background, three-quarter view, even studio lighting, square format. Make each variation clearly different in <shape / wear / colour>.` |

Output sizes seen: square 1254×1254, 16:9 1672×941.

### 4) Run it

```powershell
& "E:\anniyan\Website\.claude\skills\codexcli-image\codex-image.ps1" `
  -Name cozy-cabin.png -Kind concept `
  -Prompt 'Generate an image: a cozy wooden cabin in a snowy pine forest at dusk, warm light in the windows, painterly style, square format.'
```

Parameters:
- `-Name a.png[,b.png,...]`: one or more filenames.
- `-Dir`: the destination. Default is `GeneratedImages\`.
- `-Ref file[,file]`: images to attach, such as style references or an image to edit.
- `-Resume <thread>`: continue an earlier run, to edit its image.
- `-Kind texture|icon|concept|sheet|...`: a free label, stored in the sidecar.
- `-NoStyle`: skip `style.md`.

The helper appends the save instruction to your prompt. It also tells Codex to save the image exactly as generated. Without that, Codex "fixes" things on its own. In one test it spent two extra minutes mirror-blending a texture's edges, which left a visible kaleidoscope pattern. The helper also adds the style guide and asks for a short reply.

The helper prints JSON with `exit`, `thread`, `seconds`, `reply`, `renamed`, `errors` and one entry per file (`exists`, `width`, `height`, `hasAlpha`, `bytes`). Every saved PNG gets `<name>.json` beside it. The sidecar holds the prompt, the full prompt sent, the style guide text, the references, the thread id, the size and the date. To change an image later, get its thread id from the sidecar.

If Codex saved under a name of its own, the helper renames the file to the requested name. It only uses file names that this run's own messages mention, and never an attached reference, so parallel runs can't swap files. `renamed` lists what it did. If it says `NOT renamed`, sort the files out by hand. If a file is still missing, read `reply` and `errors`, tell me what Codex said and stop. If it mentions a usage limit, tell me and don't retry.

#### One call or several

Decide per request:
- **Several variations of one idea** (for example "3 barrel designs"): use **one call** with several `-Name`s and a "Generate N variations" prompt. Codex makes them one after another and sees all of them, so it keeps them distinct. Tested: 3 images in 149 s.
- **Different assets** (an icon, a texture and a sheet): use **parallel jobs**, one per asset (see "Several prompts at once"). They run at the same time, so 4 jobs finish in roughly the time of the slowest. Tested: 4 jobs in 205 s, where the slowest was the texture Codex insisted on post-processing.
- **A single asset**: use one call with one name.

### 5) Check it

1. Open each PNG with `Read` to check it's the right image and isn't corrupted.
2. For textures and icons, also run the check. It prints size, power-of-two, alpha and seam numbers, and writes preview JPGs to `%TEMP%\texture-prep\`: a 2×2 tiled preview, and the image on a checkerboard when it has alpha. `Read` the previews.

   ```powershell
   python -I "E:\anniyan\Website\.claude\skills\codexcli-image\texture-prep.py" check <png>
   ```
3. If something is wrong, edit the image (see "Change an image") rather than starting over.

### 6) Make it game-ready

`texture-prep.py` (run with `python -I`) writes new files and never changes its input. Keep the original Codex PNG and its sidecar, and name the results like `mud-tile-1024.png`.

**Seamless textures.** `check` gives a seam `verdict`: `clean` below 1.3, `borderline` from 1.3 to 2 (look at the tiled preview), and `visible seam` above 2. The score only means something for full-frame textures, because flat or transparent edges always score near 0. In testing, the model's own "seamless tileable" output scored 1.5, and the seam was barely visible. To make a texture truly seamless:

```powershell
$tp = "E:\anniyan\Website\.claude\skills\codexcli-image\texture-prep.py"
python -I $tp offset mud.png -o mud-offset.png        # seams now meet in a cross in the middle
& "...\codex-image.ps1" -Name mud-seamfix.png -Kind texture -Ref <dir>\mud-offset.png -Prompt 'Edit the attached image: it is a tiling ground texture that has been shifted by half, so a faint cross-shaped seam runs through the exact middle (one vertical line and one horizontal line through the centre). Repaint only a narrow band along that cross so the <material details> continue naturally across it with no visible line. Keep everything away from the cross unchanged: same content, colours, lighting, scale and framing. Square format, same size as the input.'
python -I $tp merge mud-offset.png mud-seamfix.png -o mud-tile.png   # pastes only the repaired cross back
```

`merge` keeps the offset image's own edge pixels, which come from the middle of the original and already continue across the wrap. It blends in only the middle cross from Codex's repair, so the result tiles exactly. Tested: seam 1.13 / 1.12, `clean`, with no line or mirror pattern. `--band 0.10` sets how wide the cross is, as a fraction of the size. Widen it if a seam still shows.

**Power-of-two size.**

```powershell
python -I $tp resize mud-tile.png --size 1024 --tileable -o mud-tile-1024.png   # square N x N; --tileable keeps it seamless
python -I $tp resize sheet.png --pot -o sheet-pot.png                           # each side to the nearest power of two (1672x941 -> 2048x1024)
```

`--size` centre-crops to a square first if needed. Always pass `--tileable` for tiling textures. It resamples across the wrap, which a plain resize doesn't. Use 1024 by default, and 2048 when I ask for more detail or for a hero surface. Don't upscale past 2048.

**Transparent icons and decals.** Ask for "Transparent background (real alpha channel)". Codex returns real alpha: tested with about 55% fully transparent pixels and clean edges. The subject comes out at alpha 252–253 instead of 255, though, so it's slightly see-through in UI. Fix that, then resize:

```powershell
python -I $tp alpha boot-icon.png -o boot-icon-clean.png       # alpha >= 245 -> 255, <= 8 -> 0
python -I $tp resize boot-icon-clean.png --pot -o boot-icon-1024.png
```

If `check` shows `alpha.channel: false` or 0% transparent, Codex didn't give real transparency. Run again with the transparency sentence stated more strongly. Don't cut the background out yourself unless I ask.

**Into the website.** Convert the cleaned PNG to WebP (keep alpha) at the size the page needs and save it under `public\assets\`. Keep the raw PNG and sidecar in `GeneratedImages\`.

### 7) Report

Tell me:
- what was made, with the size in pixels
- where it was saved, as clickable relative links, including any game-ready versions
- the thread id, which is also in the sidecar

### Change an image

**One that this skill made:** resume its thread, using the thread id from the run output or the sidecar. Codex keeps the first run's folder. Save to a **new** name so the original stays. Say what changes **and** what stays:

```powershell
& "...\codex-image.ps1" -Resume <thread> -Name cozy-cabin-night.png `
  -Prompt 'Edit the image you just generated: make it night time with a clear starry sky. Keep the cabin, trees, composition and style exactly the same.'
```

Tested: it changed only the sky and light.

**One of my own files** (or one whose thread is gone): attach it with `-Ref` and start the prompt with `Edit the attached image:`. `-Ref` only reads the file, and Codex can still write only in `-Dir`, so the original is never touched. Tested: the truck photo became a rainy night scene in 80 s, keeping the framing and size.

### Style references

When I attach or point at a style reference image, pass it with `-Ref`. Then say in the prompt, **by number in the order passed**, what each image is for:

```
Image 1 is a style reference only: use its <brush texture / palette / line weight / lighting>, not its content. Image 2 is the subject: <what>. ...
```

If an image is a style reference and the content comes from the text, say "Image 1 is a style reference only" and describe the subject in words. Tested with two references (a painterly style image plus the truck): a four-view prop sheet that kept the truck's design and took the brush feel from the style image. Use a reference only when it fits the asset. For example, don't apply a painterly concept-art reference to a UI icon unless I ask.

The text style guide in `style.md` is separate and always applies, unless you pass `-NoStyle` for something it doesn't fit, such as a neutral reference photo.

### Character and prop sheets

Use the sheet templates above. They need 16:9 so the views have room. Tested:
- character: front, side and back in an A-pose, with identical outfit and proportions
- prop: front, side, back and three-quarter, consistent design and rust pattern

For a set of related sheets (several characters, one gang), make the first one, then pass it as `-Ref` for the rest: "Image 1 is the previous sheet: match its layout, scale, background, lighting and rendering style exactly. New subject: …".

### Several prompts at once

Run different assets as PowerShell jobs in one tool call, at most 4 at a time:

```powershell
$s   = "E:\anniyan\Website\.claude\skills\codexcli-image\codex-image.ps1"
$dir = "E:\anniyan\Website\GeneratedImages"
$runs = @(
  @{ Name = @('mud-tile.png');  Kind = 'texture'; Ref = @(); Prompt = 'Generate an image: seamless tileable texture of ...' },
  @{ Name = @('boot-icon.png'); Kind = 'icon';    Ref = @(); Prompt = 'Generate an image: game UI inventory icon of ...' }
)
$jobs = foreach ($r in $runs) {
  Start-Job -ArgumentList $s, $dir, $r -ScriptBlock { param($s, $dir, $r)
    & $s -Dir $dir -Name $r.Name -Kind $r.Kind -Ref $r.Ref -Prompt $r.Prompt }
}
Wait-Job $jobs -Timeout 580 | Out-Null
$jobs | ForEach-Object { Receive-Job $_ 2>&1 }
```

For more than 4, work in waves of 4. If any run reports a usage limit, don't start more. Finish the ones running and tell me which prompts didn't run. Then do steps 5 and 6 for each file.

### Notes

- Never use `--dangerously-bypass-approvals-and-sandbox`. The helper runs Codex with `--sandbox workspace-write -C <dir>` and `approval_policy=never`, so Codex can write only in the destination folder and never waits for an approval that `codex exec` can't give.
- Codex also keeps its own copy of each image in `%USERPROFILE%\.codex\generated_images\<thread>\`. Leave it there.
- Never sign out of Codex or change `%USERPROFILE%\.codex\config.toml`.
