# Mixamo locomotion used by the VRM preview

Sakura Days copies this original pack and its provenance from `D:/GK2026-games/games/after-5cm/public/animations/`. Its locomotion adapter is now in `src/character/locomotion.js` and fitted idle in `src/character/idle.js`. Three small original work templates in `src/character/work.js` add reach, swing and watering actions; they are authored normalized-humanoid keyframes and are not additional downloaded Mixamo clips. The source-project extraction command below is retained as provenance and is not bundled here.

`mixamo-locomotion.json` contains the `idle`, `walk`, and `run` clips extracted from the official Three.js **r180** `Xbot.glb` sample. The Three.js example explicitly attributes the model and motion to Mixamo:

- Source asset: https://raw.githubusercontent.com/mrdoob/three.js/r180/examples/models/gltf/Xbot.glb
- Source SHA-256: `002f8d269de68e5dce3d25195caf390d1aa359bbfaae3fcf4c8dc78ec36c3ba5`
- Official example: https://github.com/mrdoob/three.js/blob/r180/examples/webgl_animation_skinning_additive_blending.html
- Adobe usage FAQ: https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html

Adobe permits incorporating Mixamo characters and animations in personal, commercial and non-profit projects, including games. The animation data remains Mixamo content; it is not relicensed as original game code or as a general-purpose asset library. The robot model, textures and unrelated animations are not included in the preview's animation pack.

To reproduce, download the pinned source asset and run this command from the project directory:

```
node scripts/extract-mixamo-locomotion.mjs path/to/Xbot.glb
```

Extraction converts bone rotations from the source rest pose into a canonical humanoid frame, maps Mixamo names to VRM humanoid bones, retains vertical hips motion, and removes horizontal root translation. Runtime retargeting handles VRM 0 axes, target hips height and missing optional bones. The normalized rig drives each model's existing skinning; no body re-rigging or model upload is required.

The preview blends the three loops, matches walk/run phase on transitions, adjusts playback to actual movement speed, and scales movement to leg length. Blinking remains procedural. This is forward locomotion with character turning, without foot IK or dedicated pivot/strafe clips; very sharp reversals and unusual clothing proportions can still need further tuning.

The active idle is a separate close-leg variation created in `src/vrm-preview/idle.js`: it retains the source idle's upper-body breathing and arm motion, replaces the wide lower-body stance with a fitted close-leg stance, counter-rotates the ankles to keep shoes upright, and lowers the pelvis slightly to preserve ground contact. The ankle spacing is fitted to each avatar's hips height. Idle feet stay planted through the loop; the same blend controller returns to this stance after walking or running. This is an adapted animation, not a newly downloaded Mixamo clip. The original source pack stays intact for reproducibility.

During this task the live Mixamo website stayed on its loading screen. The existing official Three.js distribution was used instead of claiming a new download from a signed-in Mixamo session. The retargeting approach follows the official MIT-licensed three-vrm example (the implementation here is specific to the extracted JSON): https://github.com/pixiv/three-vrm/blob/dev/packages/three-vrm/examples/humanoidAnimation/loadMixamoAnimation.js
