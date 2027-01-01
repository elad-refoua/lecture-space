
(() => {
  'use strict';
  const WOOD = { lime: 0xdcc09a, olive: 0xc6a06c, cherry: 0xb98560, walnut: 0x9a6c4a, beech: 0xd2ab86, oak: 0xbc9468 };
  window.JourneyFigureCast = {
    WOOD,
    cast: [
      { id: 'noam', name_he: 'נועם ארזי', name_en: 'Noam Arazi', height: 1.86,
        build: { width: .93, shoulders: 1.0, chest: .98, belly: 0, hips: .95, head: .98, limbs: .94 },
        hair: { style: 'swept', color: 0x3a2619 }, glasses: { style: 'round', color: 0x2a211d }, beard: null,
        palette: { skin: WOOD.beech, outer: 0x2f4a57, inner: 0xe4d8c0, bottom: 0x3a3836, shoes: 0x4a2f20, accent: 0xb9793a, trim: 0x2f4a57 },
        outfit: { top: 'coat', hem: .50, flare: .046, scarf: true, bottom: 'trousers' },
        attribute: { kind: 'notebook', color: 0x7c3f2a, grip: 'none' },
        gait: { speed: 1.28, stride: 1.05, bounce: 1.0, sway: .8, arms: .9, stance: .050, toeOut: .09, lean: .03, stoop: .06 } },
      { id: 'hila', name_he: 'הילה ארבל', name_en: 'Hila Arbel', height: 1.62,
        build: { width: .92, shoulders: .90, chest: .95, belly: 0, hips: 1.02, head: 1.0, limbs: .88 },
        hair: { style: 'bun', color: 0x4b2a1c }, glasses: null, beard: null,
        palette: { skin: WOOD.lime, outer: 0x9a5038, inner: 0xe8dcc6, bottom: 0x4b3a36, shoes: 0x5a3323, accent: 0xd9c39a, trim: 0x6d2f1e },
        outfit: { top: 'dress', hem: .30, flare: .082, sleeve: .82, bottom: 'skirtless', boot: true },
        attribute: { kind: 'tote', color: 0xd8c8a6, strap: 0xb89f78, grip: 'left' },
        gait: { speed: 1.18, stride: .90, bounce: 1.0, sway: 1.25, arms: .8, stance: .036, toeOut: .05, lean: .015, stoop: 0 } },
      { id: 'amos', name_he: 'עמוס כרמון', name_en: 'Amos Karmon', height: 1.72,
        build: { width: 1.13, shoulders: 1.04, chest: 1.08, belly: .085, hips: 1.10, head: 1.04, limbs: 1.10 },
        hair: { style: 'receding', color: 0xb9b0a2 }, glasses: null, beard: { style: 'full', color: 0xc4bbac },
        palette: { skin: WOOD.cherry, outer: 0x5f5138, inner: 0xd9cba9, bottom: 0x40352c, shoes: 0x35231a, accent: 0x8c3f2a, trim: 0x40352c },
        outfit: { top: 'jacket', hem: .82, bottom: 'trousers' },
        attribute: { kind: 'cane', color: 0x5a3018, grip: 'right' },
        gait: { speed: .92, stride: .86, bounce: .8, sway: 1.3, arms: .7, stance: .075, toeOut: .20, lean: .05, stoop: .13 } },
      { id: 'yaara', name_he: 'יערה סלעית', name_en: 'Yaara Salit', height: 1.69,
        build: { width: .97, shoulders: .97, chest: .98, belly: 0, hips: 1.0, head: .98, limbs: .96 },
        hair: { style: 'curly', color: 0x241813 }, glasses: null, beard: null,
        palette: { skin: WOOD.oak, outer: 0xbd8a35, inner: 0xe4d8c0, bottom: 0x44546a, shoes: 0xd9cfbd, accent: 0xc98f2e, trim: 0x44546a },
        outfit: { top: 'sweater', bottom: 'wide', collar: 'roll', crop: .975 },
        attribute: { kind: 'backpack', color: 0x4f5a3c, strap: 0x5a4a33, grip: 'none' },
        gait: { speed: 1.36, stride: 1.06, bounce: 1.35, sway: 1.0, arms: 1.2, stance: .046, toeOut: .06, lean: .035, stoop: -.02 } },
      { id: 'ingrid', name_he: 'אינגריד פאלק', name_en: 'Ingrid Falk', height: 1.77,
        build: { width: .90, shoulders: .95, chest: .94, belly: 0, hips: .97, head: .97, limbs: .88 },
        hair: { style: 'bob', color: 0xcfc7b8 }, glasses: { style: 'square', color: 0x7a2f22 }, beard: null,
        palette: { skin: WOOD.lime, outer: 0xc9b795, inner: 0x4a5a4c, bottom: 0x57504a, shoes: 0x2f2622, accent: 0x4a5a4c, collar: 0x4a5a4c, trim: 0x9c835a },
        outfit: { top: 'coat', hem: .38, flare: .055, belt: true, collar: 'roll', bottom: 'trousers' },
        attribute: { kind: 'folder', color: 0x3e5a63, grip: 'none' },
        gait: { speed: 1.18, stride: 1.0, bounce: .75, sway: .7, arms: .8, stance: .038, toeOut: .05, lean: 0, stoop: -.03 } },
      { id: 'samuel', name_he: 'סמואל אדיו', name_en: 'Samuel Adeyo', height: 1.79,
        build: { width: 1.03, shoulders: 1.10, chest: 1.05, belly: .01, hips: .98, head: 1.0, limbs: 1.06 },
        hair: { style: 'crop', color: 0x1b1412 }, glasses: null, beard: { style: 'short', color: 0x1f1613 },
        palette: { skin: WOOD.walnut, outer: 0x5c6b45, inner: 0xe6dcc6, bottom: 0x8d7450, shoes: 0x3a251a, accent: 0xa9502f, trim: 0x3a251a },
        outfit: { top: 'cardigan', hem: .85, bottom: 'trousers' },
        attribute: { kind: 'satchel', color: 0x7a4524, strap: 0x5b321b, grip: 'none' },
        gait: { speed: 1.25, stride: 1.02, bounce: 1.1, sway: .9, arms: 1.1, stance: .060, toeOut: .13, lean: .02, stoop: .01 } }
    ]
  };
})();
