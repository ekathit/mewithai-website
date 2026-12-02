# Office Asset Extraction Report
## Library Summary
Total assets in manifest: 38
Architecture assets: 3
Furniture assets: 12
Equipment assets: 23
Total assets requiring manual review: 6

## Removal Note — 2026-08-25
The rejected door, wall, and window image assets were removed from the active system because their form/style was rejected.

Current active manifest:
- Total assets in manifest: 38
- Architecture assets: 3
- Furniture assets: 12
- Equipment assets: 23

Removed active categories:
- `architecture/doors`
- `architecture/walls`
- `architecture/windows`
- `architecture/windows/elements`
- `architecture/windows/views`
- `architecture/glass`

The source PNG files for those removed categories were deleted from `public/office-assets/architecture/`.
The reusable scene layout was also reset so `/office` and `/office/edit` no longer reference those removed images.

## Removal Note — 2026-08-25 / Glass partitions
The remaining glass partition assets were removed from the active system because their form/style was rejected.

## Addition Note — 2026-08-25 / Office walls
Two new office wall assets were extracted from `ChatGPT Image 25 ส.ค. 2569 08_02_47.png` and added as axis-stretchable architecture assets.

Added active category:
- `architecture/walls`: 2

## Addition Note — 2026-08-25 / Office partitions
One glass partition asset was extracted from `codex-clipboard-c4ab497e-0b7a-4b88-a4dc-af1a7142b912.png` and added as an axis-stretchable architecture partition asset.

Added active category:
- `architecture/partitions`: 1

## Addition Note — 2026-08-25 / Office furniture
Eight office desk furniture assets were extracted from `ChatGPT Image 25 ส.ค. 2569 11_40_21.png` and added as normal draggable office furniture assets.

Added active category:
- `furniture/office`: 8

## Addition Note — 2026-08-25 / Office furniture chairs
Four office chair furniture assets were extracted from `ChatGPT Image 25 ส.ค. 2569 11_45_06.png` and added as normal draggable office furniture assets.

Added active category:
- `furniture/office`: +4

## Source Sheets
- `office-wall-kit-01`: `ChatGPT Image 25 ส.ค. 2569 08_02_47.png` (1672x940)
- `office-partition-kit-01`: `codex-clipboard-c4ab497e-0b7a-4b88-a4dc-af1a7142b912.png` (887x361)
- `office-furniture-desk-kit-01`: `ChatGPT Image 25 ส.ค. 2569 11_40_21.png` (1536x1024)
- `office-furniture-chair-kit-01`: `ChatGPT Image 25 ส.ค. 2569 11_45_06.png` (1536x1024)
- `equipment-kit-01`: `codex-clipboard-fb660cd4-6ebd-47e0-89cd-14e3c3363212.png` (1517x743)

## Architecture Kit
The rejected architecture assets are no longer active and are no longer listed here.

Current active architecture assets: 3

### Office Walls
- `wall-office-horizontal`: 1535 × 220, orientation `horizontal`, resize mode `axis-stretch`
- `wall-office-vertical`: 82 × 385, orientation `vertical`, resize mode `axis-stretch`

### Office Partitions
- `partition-glass-horizontal`: 852 × 340, orientation `horizontal`, resize mode `axis-stretch`

## Office Furniture Kit
Source sheets:
- `ChatGPT Image 25 ส.ค. 2569 11_40_21.png` (`office-furniture-desk-kit-01`)
- `ChatGPT Image 25 ส.ค. 2569 11_45_06.png` (`office-furniture-chair-kit-01`)
- `ChatGPT Image 25 ส.ค. 2569 12_51_32.png` (`office-furniture-storage-kit-01`)
- `ChatGPT Image 25 ส.ค. 2569 16_52_27.png` (`office-furniture-counter-kit-01`)

Total office furniture assets extracted: 44

### Office Furniture Categories
- `furniture/office`: 36
- `furniture/storage`: 8

### Office Furniture Assets
- `office-desk-computer-front`: 374 × 331
- `office-desk-computer-left`: 207 × 340
- `office-desk-computer-right`: 210 × 335
- `office-desk-computer-back`: 369 × 329
- `office-desk-plain-front-wide`: 372 × 240
- `office-desk-plain-left`: 193 × 238
- `office-desk-plain-right`: 199 × 245
- `office-desk-plain-back-wide`: 372 × 239
- `office-chair-front`: 220 × 415
- `office-chair-left`: 233 × 415
- `office-chair-right`: 232 × 415
- `office-chair-back`: 218 × 415
- `office-cabinet-tall-front`: 350 × 500
- `office-cabinet-tall-left`: 170 × 500
- `office-cabinet-tall-right`: 168 × 500
- `office-cabinet-tall-back`: 346 × 500
- `office-bookshelf-open-front`: 365 × 455
- `office-bookshelf-open-left`: 152 × 455
- `office-bookshelf-open-right`: 152 × 455
- `office-bookshelf-open-back`: 338 × 455
- `office-low-storage-filled-front`: 406 × 150
- `office-low-storage-filled-left`: 125 × 151
- `office-low-storage-filled-right`: 125 × 151
- `office-low-storage-filled-back`: 410 × 151
- `office-low-storage-glass-front`: 406 × 145
- `office-low-storage-glass-left`: 125 × 145
- `office-low-storage-glass-right`: 125 × 145
- `office-low-storage-glass-back`: 420 × 145
- `office-corner-storage-filled-front`: 450 × 160
- `office-corner-storage-filled-left`: 127 × 160
- `office-corner-storage-filled-right`: 125 × 160
- `office-corner-storage-filled-back`: 460 × 160
- `office-corner-storage-plain-front`: 450 × 160
- `office-corner-storage-plain-left`: 127 × 160
- `office-corner-storage-plain-right`: 125 × 160
- `office-corner-storage-plain-back`: 460 × 160
- `office-countertop-rect-wide`: 452 × 95
- `office-countertop-rect-narrow-left`: 144 × 95
- `office-countertop-rect-narrow-right`: 144 × 95
- `office-countertop-rect-long`: 456 × 95
- `office-countertop-l-wide-left`: 452 × 158
- `office-countertop-l-narrow-left`: 144 × 158
- `office-countertop-l-narrow-right`: 144 × 158
- `office-countertop-u-wide`: 456 × 158

### Office Furniture Physical Families
- `office-chair`: front / left / right / back share `basePhysicalHeight: 14`
- `office-desk-computer`: front / left / right / back share `basePhysicalHeight: 14`
- `office-desk-plain`: front-wide / left / right / back-wide share `basePhysicalHeight: 14`
- `office-cabinet-tall`: front / left / right / back share `basePhysicalHeight: 24`
- `office-bookshelf-open`: front / left / right / back share `basePhysicalHeight: 20`
- `office-low-storage-filled`: front / left / right / back share `basePhysicalHeight: 8`
- `office-low-storage-glass`: front / left / right / back share `basePhysicalHeight: 8`
- `office-corner-storage-filled`: front / left / right / back share `basePhysicalHeight: 9`
- `office-corner-storage-plain`: front / left / right / back share `basePhysicalHeight: 9`

## Equipment Kit
Source sheet: `codex-clipboard-fb660cd4-6ebd-47e0-89cd-14e3c3363212.png` (`equipment-kit-01`)
Total equipment assets extracted: 23
Assets requiring review: 6
Duplicate reference images skipped: all bottom reference images were skipped.
Desk Phone, Calculator and Refrigerator were NOT added.
Existing Architecture assets were removed from the active system.

### Equipment Categories
- `equipment/computer`: 10
- `equipment/meeting`: 2
- `equipment/office`: 2
- `equipment/pantry`: 4
- `equipment/special`: 1
- `equipment/utility`: 4

### Equipment Needs Review
- `keyboard`: background-may-not-be-fully-removed
- `laptop-closed`: background-may-not-be-fully-removed
- `large-wall-monitor`: background-may-not-be-fully-removed
- `whiteboard`: background-may-not-be-fully-removed
- `microwave`: background-may-not-be-fully-removed
- `aquarium-with-cabinet`: background-may-not-be-fully-removed

### Equipment QC Notes
- Bottom `WALL-MOUNTED EQUIPMENT (REFERENCE)` and `OTHER VIEW REFERENCE (EXAMPLE)` duplicates were not extracted.
- No headings, labels, summary box, dotted divider lines, borders, or decorative UI elements were extracted.
- Aquarium and cabinet/base are preserved as one combined asset.
- Whiteboard, Large Wall Monitor / TV, and Wall Air Conditioner include `mounting: wall` metadata.
- Excluded assets confirmed not created: Desk Phone, Calculator, Refrigerator, Mouse, Stapler, Presentation Remote, Conference Speakerphone, Paper Tray.

## Extraction Notes
- Background removal used flood fill from crop edges and a beige-paper criterion so glass, screens, white equipment bodies, and pale details are preserved.
- Original artwork proportions and resolution were preserved; only crop and transparent padding were applied.
- No artwork was redrawn, recolored, upscaled, rotated, smoothed, or AI-enhanced.
