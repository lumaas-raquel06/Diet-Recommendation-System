# Meal images

`meal-photo-atlas.png` was generated using the built-in image generation tool. Prompt: create a square 5-by-5 grid of naturally lit, top-down Filipino demonstration meals on a neutral cream background, including rice dishes, chicken tinola, adobo, vegetables, tofu, fish, fruit, corn, sweet potato and egg, with no text or labels.

Images are illustrative and related meal records reuse images. Some images approximate rather than exactly depict the recipe, including the corn-and-banana records. They do not verify ingredients, portions, prices or allergen safety. The app uses a fallback icon for unknown meal IDs.

The 28 additional meals (`b16`–`b22`, `l16`–`l22`, `d16`–`d22`, `s16`–`s22`) each have a dedicated image generated with the built-in image generation tool. App assets are `meal-photos/<meal-id>.jpg`, resized to 384 × 384 for mobile use. Originals are preserved under `output/imagegen/meal-originals/` in the project root. The complete prompts are recorded there in `prompts.json`.

The prompt set describes the named meal and its listed ingredients, centered in a white ceramic bowl on a warm neutral tabletop, using natural light and a three-quarter overhead view, without text or additional side dishes. These are generated illustrative images, not photos from the downloaded recipe dataset. All 88 current meal IDs have image mappings. Newly introduced future IDs retain the fallback icon until assigned an image.

To reproduce resizing after generation: `powershell -ExecutionPolicy Bypass -File frontend/scripts/prepare-meal-photos.ps1` from the project root. No existing atlas assets are overwritten.

Eight dataset-derived entries ds046, ds079, ds082, ds095, ds101, ds125, ds129 and ds133 also have dedicated generated images in `meal-photos/<id>.jpg`. These are original illustrations, not source website photos. Active image coverage is now 96 meals.

The 52-meal expansion adds 12 generated dish-family illustrations (`family-*.jpg`) shared by related meals. All 150 active IDs have local image mappings. Images represent a dish family and may differ from individual recipes. Complete prompts are preserved in `output/imagegen/meal-originals/expansion-prompts.json`.
