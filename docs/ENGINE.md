# Engine and data guide

## Input

`compile(options, state)` accepts a partial set of options. Call `node scripts/drip.js --list` to inspect catalog IDs and choices. Automatic options use an empty string.

| Option | Accepted value |
| --- | --- |
| mode | candid, cinematic, vogue or abstract |
| substyle, camera | Exact choices from the selected mode |
| intensity | Integer from 1 through 7 |
| sex, hair, body, skin | Values from the identity bank. Hair and body allow Random |
| ref | Optional direction, up to 600 characters. Pipe separators and conflicting aspect flags are removed |
| treatment | Color or Black & White |
| vehicle, pool, model | Boolean and optional compatible pool ID or full vehicle name |
| location, time | Zero-based location ID or string and optional time override |
| height, crop, ratio | Camera height, crop and a single aspect ratio |
| effect | ID in the active technique bank |
| engine | Nano Banana, GPT Image, Generic or Midjourney |
| seed | Up to 96 characters. Empty lets the scene vary |

`state.locked` holds the four resolved identity traits. `state.anchor` sets a positive take number. `state.recent` contains up to three location IDs to avoid when options allow. `state.roll` can make a single unseeded take replayable. The UI stores these fields locally. The compiler never writes them.

## Decision order

1. Check inputs, resolve a named car to its pool and resolve identity before selecting clothing.
2. Match substyle and camera. Keep vehicle-accessible locations and compatible tiers when a vehicle is requested. For an explicit technique, keep scenes where at least one permitted camera fits. Only then avoid recent locations for unseeded rolls.
3. Choose wardrobe, shoes, headwear and jewelry. Pick one full outfit or a top and bottom. Check temperature, setting and character compatibility. With automatic car selection, draw a pool uniformly within the scene tier, then draw a model in that pool. A four-car pool and twenty-car pool can have the same pool probability.
4. Resolve pose and techniques. The seven Abstract hero families are surreal, architecture, science, optical_fx, abstract_pattern, hybrid and signal. A compatible manual override takes priority. Starting at intensity 4, prefer one eligible hero, favoring the selected style. Incompatible support effects can preclude a hero. Never stack hero families. The Abstract technique caps by level are 2, 2, 4, 4, 5, 5 and 6.
5. Produce tagged slots and plain text from the same scene. Only Midjourney receives trailing aspect and raw-style flags. The other targets share descriptive wording. `photoSet(take)` uses the same resolved scene and changes framing and pose for three separate images. The set deliberately replaces the original crop and height. The portrait omits out-of-frame wardrobe details.

## Catalog rules

- `assets/scenes.v23.json` contains the versioned identity, scene, fashion, pose, vehicle, camera and style banks.
- `assets/techniques.v23.json` holds the active entries, with ID, family, minimum, mode mask, name, visible result and verification state. Mode letters are c for Candid, m for Cinematic, v for Vogue and a for Abstract. The 342 expansion rows match the v23 standalone Abstract data.
- `assets/companion.v23.json` is a browse-and-copy reference. Constraint tags and name matches are informational. Inclusion here never makes an entry automatic.
- Five entries remain searchable while blocked by compatibility rules. Anamorphic mumps, spaghettification and anamorphosis conflict with the anatomy safeguard. Day-night paradox conflicts with the single time-of-day rule. Selenium toning has a purple cast incompatible with neutral grayscale. Catalog size does not imply that every item can appear in every mode. Do not claim that different ID strings settle semantic duplication.
- Manually edited text is user-controlled. The compatibility rules apply to generated drafts only. A repeated seed controls local choices within the same build and state. It cannot control downstream image generation.

## Reusing the compiler

Use the package entry point in a Node project or include `src/engine.js` in a web application and pass the scene data plus the active technique array as `CODEX` to `createStudio`. A host such as Doughjo can use the clean text or three shot strings without sharing account data or making a network call. No Android integration ships in this release.
