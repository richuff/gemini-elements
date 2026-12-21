/**
 * periodic_ui.js — 亮色高科技元素周期表模型选择器 (紧凑不超屏版)
 *
 * 彻底解决原生窗口在左上方弹出的问题：
 *   1. 打开模态框时绝不调用原生触发器的 click()，仅展开自定义模态框。
 *   2. 原生选择器通过透明度与尺寸收缩隐藏，杜绝 (0,0) 定位异常。
 *   3. 真实模型静态预置与动态感知：Neon(氖)、Carbon(碳)、Argon(氩)、Hydrogen(氢)按全称精准映射入周期表对应格。
 *   4. 最下方为“其他模型”专属区域（Gemini 3.8 Flash、Claude Sonnet/Opus、GPT-OSS）。
 *   5. 点击模型时完全静默切换，绝不闪烁原生菜单。
 */

(function () {
  const UI_VERSION = '20261219-v5';
  if (window.__agyElementsCleanup) {
    try { window.__agyElementsCleanup(); } catch (e) {}
  }

  // 清除旧版本任何残留 DOM 与观察器
  if (window.__agyElementsObserver) {
    try { window.__agyElementsObserver.disconnect(); } catch (e) {}
  }
  if (window.__agyElementsHeartbeat) {
    try { clearInterval(window.__agyElementsHeartbeat); } catch (e) {}
  }

  ['agy-elements-trigger-btn', 'agy-custom-model-trigger', 'agy-elements-modal-overlay', 'agy-model-modal-overlay', 'agy-periodic-modal-overlay',
   'agy-elements-styles', 'agy-model-elements-styles', 'agy-light-periodic-styles', 'agy-model-toast', 'agy-effort-popover'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });

  // 118 化学元素标准全库 (周期 1~7)
  const PERIODIC_TABLE = [
    // 周期 1
    { z: 1, s: 'H', zh: '氢', en: 'Hydrogen', p: 1, g: 1, cat: 'nonmetal' },
    { z: 2, s: 'He', zh: '氦', en: 'Helium', p: 1, g: 18, cat: 'noble' },

    // 周期 2
    { z: 3, s: 'Li', zh: '锂', en: 'Lithium', p: 2, g: 1, cat: 'alkali' },
    { z: 4, s: 'Be', zh: '铍', en: 'Beryllium', p: 2, g: 2, cat: 'alkaline' },
    { z: 5, s: 'B', zh: '硼', en: 'Boron', p: 2, g: 13, cat: 'metalloid' },
    { z: 6, s: 'C', zh: '碳', en: 'Carbon', p: 2, g: 14, cat: 'nonmetal' },
    { z: 7, s: 'N', zh: '氮', en: 'Nitrogen', p: 2, g: 15, cat: 'nonmetal' },
    { z: 8, s: 'O', zh: '氧', en: 'Oxygen', p: 2, g: 16, cat: 'nonmetal' },
    { z: 9, s: 'F', zh: '氟', en: 'Fluorine', p: 2, g: 17, cat: 'halogen' },
    { z: 10, s: 'Ne', zh: '氖', en: 'Neon', p: 2, g: 18, cat: 'noble' },

    // 周期 3
    { z: 11, s: 'Na', zh: '钠', en: 'Sodium', p: 3, g: 1, cat: 'alkali' },
    { z: 12, s: 'Mg', zh: '镁', en: 'Magnesium', p: 3, g: 2, cat: 'alkaline' },
    { z: 13, s: 'Al', zh: '铝', en: 'Aluminium', p: 3, g: 13, cat: 'post-transition' },
    { z: 14, s: 'Si', zh: '硅', en: 'Silicon', p: 3, g: 14, cat: 'metalloid' },
    { z: 15, s: 'P', zh: '磷', en: 'Phosphorus', p: 3, g: 15, cat: 'nonmetal' },
    { z: 16, s: 'S', zh: '硫', en: 'Sulfur', p: 3, g: 16, cat: 'nonmetal' },
    { z: 17, s: 'Cl', zh: '氯', en: 'Chlorine', p: 3, g: 17, cat: 'halogen' },
    { z: 18, s: 'Ar', zh: '氩', en: 'Argon', p: 3, g: 18, cat: 'noble' },

    // 周期 4
    { z: 19, s: 'K', zh: '钾', en: 'Potassium', p: 4, g: 1, cat: 'alkali' },
    { z: 20, s: 'Ca', zh: '钙', en: 'Calcium', p: 4, g: 2, cat: 'alkaline' },
    { z: 21, s: 'Sc', zh: '钪', en: 'Scandium', p: 4, g: 3, cat: 'transition' },
    { z: 22, s: 'Ti', zh: '钛', en: 'Titanium', p: 4, g: 4, cat: 'transition' },
    { z: 23, s: 'V', zh: '钒', en: 'Vanadium', p: 4, g: 5, cat: 'transition' },
    { z: 24, s: 'Cr', zh: '铬', en: 'Chromium', p: 4, g: 6, cat: 'transition' },
    { z: 25, s: 'Mn', zh: '锰', en: 'Manganese', p: 4, g: 7, cat: 'transition' },
    { z: 26, s: 'Fe', zh: '铁', en: 'Iron', p: 4, g: 8, cat: 'transition' },
    { z: 27, s: 'Co', zh: '钴', en: 'Cobalt', p: 4, g: 9, cat: 'transition' },
    { z: 28, s: 'Ni', zh: '镍', en: 'Nickel', p: 4, g: 10, cat: 'transition' },
    { z: 29, s: 'Cu', zh: '铜', en: 'Copper', p: 4, g: 11, cat: 'transition' },
    { z: 30, s: 'Zn', zh: '锌', en: 'Zinc', p: 4, g: 12, cat: 'transition' },
    { z: 31, s: 'Ga', zh: '镓', en: 'Gallium', p: 4, g: 13, cat: 'post-transition' },
    { z: 32, s: 'Ge', zh: '锗', en: 'Germanium', p: 4, g: 14, cat: 'metalloid' },
    { z: 33, s: 'As', zh: '砷', en: 'Arsenic', p: 4, g: 15, cat: 'metalloid' },
    { z: 34, s: 'Se', zh: '硒', en: 'Selenium', p: 4, g: 16, cat: 'nonmetal' },
    { z: 35, s: 'Br', zh: '溴', en: 'Bromine', p: 4, g: 17, cat: 'halogen' },
    { z: 36, s: 'Kr', zh: '氪', en: 'Krypton', p: 4, g: 18, cat: 'noble' },

    // 周期 5
    { z: 37, s: 'Rb', zh: '铷', en: 'Rubidium', p: 5, g: 1, cat: 'alkali' },
    { z: 38, s: 'Sr', zh: '锶', en: 'Strontium', p: 5, g: 2, cat: 'alkaline' },
    { z: 39, s: 'Y', zh: '钇', en: 'Yttrium', p: 5, g: 3, cat: 'transition' },
    { z: 40, s: 'Zr', zh: '锆', en: 'Zirconium', p: 5, g: 4, cat: 'transition' },
    { z: 41, s: 'Nb', zh: '铌', en: 'Niobium', p: 5, g: 5, cat: 'transition' },
    { z: 42, s: 'Mo', zh: '钼', en: 'Molybdenum', p: 5, g: 6, cat: 'transition' },
    { z: 43, s: 'Tc', zh: '锝', en: 'Technetium', p: 5, g: 7, cat: 'transition', radioactive: true },
    { z: 44, s: 'Ru', zh: '钌', en: 'Ruthenium', p: 5, g: 8, cat: 'transition' },
    { z: 45, s: 'Rh', zh: '铑', en: 'Rhodium', p: 5, g: 9, cat: 'transition' },
    { z: 46, s: 'Pd', zh: '钯', en: 'Palladium', p: 5, g: 10, cat: 'transition' },
    { z: 47, s: 'Ag', zh: '银', en: 'Silver', p: 5, g: 11, cat: 'transition' },
    { z: 48, s: 'Cd', zh: '镉', en: 'Cadmium', p: 5, g: 12, cat: 'transition' },
    { z: 49, s: 'In', zh: '铟', en: 'Indium', p: 5, g: 13, cat: 'post-transition' },
    { z: 50, s: 'Sn', zh: '锡', en: 'Tin', p: 5, g: 14, cat: 'post-transition' },
    { z: 51, s: 'Sb', zh: '锑', en: 'Antimony', p: 5, g: 15, cat: 'metalloid' },
    { z: 52, s: 'Te', zh: '碲', en: 'Tellurium', p: 5, g: 16, cat: 'metalloid' },
    { z: 53, s: 'I', zh: '碘', en: 'Iodine', p: 5, g: 17, cat: 'halogen' },
    { z: 54, s: 'Xe', zh: '氙', en: 'Xenon', p: 5, g: 18, cat: 'noble' },

    // 周期 6
    { z: 55, s: 'Cs', zh: '铯', en: 'Caesium', p: 6, g: 1, cat: 'alkali' },
    { z: 56, s: 'Ba', zh: '钡', en: 'Barium', p: 6, g: 2, cat: 'alkaline' },
    { z: '57-71', s: 'La*', zh: '镧系', en: 'Lanthanides', p: 6, g: 3, cat: 'lanthanide', isSeriesPlaceholder: true, seriesType: 'lanthanide' },
    { z: 72, s: 'Hf', zh: '铪', en: 'Hafnium', p: 6, g: 4, cat: 'transition' },
    { z: 73, s: 'Ta', zh: '钽', en: 'Tantalum', p: 6, g: 5, cat: 'transition' },
    { z: 74, s: 'W', zh: '钨', en: 'Tungsten', p: 6, g: 6, cat: 'transition' },
    { z: 75, s: 'Re', zh: '铼', en: 'Rhenium', p: 6, g: 7, cat: 'transition' },
    { z: 76, s: 'Os', zh: '锇', en: 'Osmium', p: 6, g: 8, cat: 'transition' },
    { z: 77, s: 'Ir', zh: '铱', en: 'Iridium', p: 6, g: 9, cat: 'transition' },
    { z: 78, s: 'Pt', zh: '铂', en: 'Platinum', p: 6, g: 10, cat: 'transition' },
    { z: 79, s: 'Au', zh: '金', en: 'Gold', p: 6, g: 11, cat: 'transition' },
    { z: 80, s: 'Hg', zh: '汞', en: 'Mercury', p: 6, g: 12, cat: 'transition' },
    { z: 81, s: 'Tl', zh: '铊', en: 'Thallium', p: 6, g: 13, cat: 'post-transition' },
    { z: 82, s: 'Pb', zh: '铅', en: 'Lead', p: 6, g: 14, cat: 'post-transition' },
    { z: 83, s: 'Bi', zh: '铋', en: 'Bismuth', p: 6, g: 15, cat: 'post-transition' },
    { z: 84, s: 'Po', zh: '钋', en: 'Polonium', p: 6, g: 16, cat: 'post-transition', radioactive: true },
    { z: 85, s: 'At', zh: '砹', en: 'Astatine', p: 6, g: 17, cat: 'halogen', radioactive: true },
    { z: 86, s: 'Rn', zh: '氡', en: 'Radon', p: 6, g: 18, cat: 'noble', radioactive: true },

    // 周期 7
    { z: 87, s: 'Fr', zh: '钫', en: 'Francium', p: 7, g: 1, cat: 'alkali', radioactive: true },
    { z: 88, s: 'Ra', zh: '镭', en: 'Radium', p: 7, g: 2, cat: 'alkaline', radioactive: true },
    { z: '89-103', s: 'Ac*', zh: '锕系', en: 'Actinides', p: 7, g: 3, cat: 'actinide', isSeriesPlaceholder: true, seriesType: 'actinide', radioactive: true },
    { z: 104, s: 'Rf', zh: '𬬻', en: 'Rutherfordium', p: 7, g: 4, cat: 'transition', radioactive: true },
    { z: 105, s: 'Db', zh: '𬭊', en: 'Dubnium', p: 7, g: 5, cat: 'transition', radioactive: true },
    { z: 106, s: 'Sg', zh: '𬭳', en: 'Seaborgium', p: 7, g: 6, cat: 'transition', radioactive: true },
    { z: 107, s: 'Bh', zh: '𬭛', en: 'Bohrium', p: 7, g: 7, cat: 'transition', radioactive: true },
    { z: 108, s: 'Hs', zh: '𬭶', en: 'Hassium', p: 7, g: 8, cat: 'transition', radioactive: true },
    { z: 109, s: 'Mt', zh: '𬭵', en: 'Meitnerium', p: 7, g: 9, cat: 'transition', radioactive: true },
    { z: 110, s: 'Ds', zh: '𬭝', en: 'Darmstadtium', p: 7, g: 10, cat: 'transition', radioactive: true },
    { z: 111, s: 'Rg', zh: '𬭑', en: 'Roentgenium', p: 7, g: 11, cat: 'transition', radioactive: true },
    { z: 112, s: 'Cn', zh: '鎶', en: 'Copernicium', p: 7, g: 12, cat: 'transition', radioactive: true },
    { z: 113, s: 'Nh', zh: '鉨', en: 'Nihonium', p: 7, g: 13, cat: 'post-transition', radioactive: true },
    { z: 114, s: 'Fl', zh: '鈇', en: 'Flerovium', p: 7, g: 14, cat: 'post-transition', radioactive: true },
    { z: 115, s: 'Mc', zh: '镆', en: 'Moscovium', p: 7, g: 15, cat: 'post-transition', radioactive: true },
    { z: 116, s: 'Lv', zh: '𫟷', en: 'Livermorium', p: 7, g: 16, cat: 'post-transition', radioactive: true },
    { z: 117, s: 'Ts', zh: '鿬', en: 'Tennessine', p: 7, g: 17, cat: 'halogen', radioactive: true },
    { z: 118, s: 'Og', zh: '鿫', en: 'Oganesson', p: 7, g: 18, cat: 'noble', radioactive: true }
  ];

  // 镧系元素族 (57 La ~ 71 Lu，15 元素)
  const LANTHANIDES = [
    { z: 57, s: 'La', zh: '镧', en: 'Lanthanum', cat: 'lanthanide' },
    { z: 58, s: 'Ce', zh: '铈', en: 'Cerium', cat: 'lanthanide' },
    { z: 59, s: 'Pr', zh: '镨', en: 'Praseodymium', cat: 'lanthanide' },
    { z: 60, s: 'Nd', zh: '钕', en: 'Neodymium', cat: 'lanthanide' },
    { z: 61, s: 'Pm', zh: '钷', en: 'Promethium', cat: 'lanthanide', radioactive: true },
    { z: 62, s: 'Sm', zh: '钐', en: 'Samarium', cat: 'lanthanide' },
    { z: 63, s: 'Eu', zh: '铕', en: 'Europium', cat: 'lanthanide' },
    { z: 64, s: 'Gd', zh: '钆', en: 'Gadolinium', cat: 'lanthanide' },
    { z: 65, s: 'Tb', zh: '铽', en: 'Terbium', cat: 'lanthanide' },
    { z: 66, s: 'Dy', zh: '镝', en: 'Dysprosium', cat: 'lanthanide' },
    { z: 67, s: 'Ho', zh: '钬', en: 'Holmium', cat: 'lanthanide' },
    { z: 68, s: 'Er', zh: '铒', en: 'Erbium', cat: 'lanthanide' },
    { z: 69, s: 'Tm', zh: '铥', en: 'Thulium', cat: 'lanthanide' },
    { z: 70, s: 'Yb', zh: '镱', en: 'Ytterbium', cat: 'lanthanide' },
    { z: 71, s: 'Lu', zh: '镥', en: 'Lutetium', cat: 'lanthanide' }
  ];

  // 锕系元素族 (89 Ac ~ 103 Lr，全 15 个均为放射性元素核素)
  const ACTINIDES = [
    { z: 89, s: 'Ac', zh: '锕', en: 'Actinium', cat: 'actinide', radioactive: true },
    { z: 90, s: 'Th', zh: '钍', en: 'Thorium', cat: 'actinide', radioactive: true },
    { z: 91, s: 'Pa', zh: '镤', en: 'Protactinium', cat: 'actinide', radioactive: true },
    { z: 92, s: 'U', zh: '铀', en: 'Uranium', cat: 'actinide', radioactive: true },
    { z: 93, s: 'Np', zh: '镎', en: 'Neptunium', cat: 'actinide', radioactive: true },
    { z: 94, s: 'Pu', zh: '钚', en: 'Plutonium', cat: 'actinide', radioactive: true },
    { z: 95, s: 'Am', zh: '镅', en: 'Americium', cat: 'actinide', radioactive: true },
    { z: 96, s: 'Cm', zh: '锔', en: 'Curium', cat: 'actinide', radioactive: true },
    { z: 97, s: 'Bk', zh: '锫', en: 'Berkelium', cat: 'actinide', radioactive: true },
    { z: 98, s: 'Cf', zh: '锎', en: 'Californium', cat: 'actinide', radioactive: true },
    { z: 99, s: 'Es', zh: '锿', en: 'Einsteinium', cat: 'actinide', radioactive: true },
    { z: 100, s: 'Fm', zh: '镄', en: 'Fermium', cat: 'actinide', radioactive: true },
    { z: 101, s: 'Md', zh: '钔', en: 'Mendelevium', cat: 'actinide', radioactive: true },
    { z: 102, s: 'No', zh: '锘', en: 'Nobelium', cat: 'actinide', radioactive: true },
    { z: 103, s: 'Lr', zh: '铹', en: 'Lawrencium', cat: 'actinide', radioactive: true }
  ];

  // 全 118 元素实体集合（剔除占位格后包含镧系与锕系全量个体）
  const ALL_ELEMENTS = [
    ...PERIODIC_TABLE.filter(e => !e.isSeriesPlaceholder),
    ...LANTHANIDES,
    ...ACTINIDES
  ];

  // 基础已知 Gemini 4 元素模型库（作为目录索引，由动态探测机制接管其实际可用性）
  const CATALOG_ELEMENT_MODELS = [
    { label: 'Gemini 4 Hydrogen', elemEn: 'hydrogen', elemZh: '氢', hasEffort: true },
    { label: 'Gemini 4 Neon', elemEn: 'neon', elemZh: '氖', hasEffort: false },
    { label: 'Gemini 4 Carbon', elemEn: 'carbon', elemZh: '碳', hasEffort: false },
    { label: 'Gemini 4 Argon', elemEn: 'argon', elemZh: '氩', hasEffort: false }
  ];

  // Bilingual i18n (English default, Simplified Chinese 'zh', persisted in localStorage)
  const LANG_STORAGE_KEY = 'gemini-elements:lang';
  function getStoredLang() {
    try {
      const saved = window.localStorage && window.localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'zh' ? 'zh' : 'en';
    } catch (_) {
      return 'en';
    }
  }
  let currentLang = getStoredLang();

  const CAT_LABELS = {
    en: {
      nonmetal: 'Nonmetal',
      noble: 'Noble Gas',
      alkali: 'Alkali Metal',
      alkaline: 'Alkaline Earth Metal',
      metalloid: 'Metalloid',
      halogen: 'Halogen',
      'post-transition': 'Post-Transition Metal',
      transition: 'Transition Metal',
      lanthanide: 'Lanthanide',
      actinide: 'Actinide'
    },
    zh: {
      nonmetal: '非金属',
      noble: '稀有气体',
      alkali: '碱金属',
      alkaline: '碱土金属',
      metalloid: '类金属',
      halogen: '卤素',
      'post-transition': '贫金属',
      transition: '过渡金属',
      lanthanide: '镧系元素',
      actinide: '锕系元素'
    }
  };

  const I18N = {
    en: {
      defaultModel: 'Default Model',
      triggerTooltip: (name) => `Current model: ${name} (Click to switch)`,
      modalTitle: 'Model Selection Matrix',
      modalSubtitle: '118 Chemical Elements + Lanthanide & Actinide Series · Open models glow',
      settingsTitle: 'Settings',
      settingsHeader: 'Settings',
      settingsLangLabel: 'Language',
      settingsLangHint: 'Applies live to all UI labels & tooltips',
      closeEscTitle: 'Close (Esc)',
      closeTitle: 'Close',
      legendCurrent: 'Active',
      legendAvailable: 'Open',
      legendUnauthorized: 'Locked',
      legendRadioactive: 'Radioactive',
      seriesActinideTooltip: 'Actinide Series (89–103) · All radioactive nuclides · Click to jump to Actinides',
      seriesLanthanideTooltip: 'Lanthanide Series (57–71) · Click to jump to Lanthanides',
      radioactiveSeriesTitle: 'Radioactive series',
      radioactiveNuclideTitle: 'Radioactive nuclide',
      cellCurrentTooltip: (label, elem, catLabel) => `${elem.z}. ${elem.en} (${elem.s}) · ${catLabel} · Active model: ${label}`,
      cellAvailableTooltip: (label, elem, catLabel) => `${elem.z}. ${elem.en} (${elem.s}) · ${catLabel} · Matched model: ${label} (Open · Click to switch)`,
      cellUnauthorizedTooltip: (label, elem, catLabel) => `${elem.z}. ${elem.en} (${elem.s}) · ${catLabel} · Matched model: ${label} (Released · No access on current account)`,
      cellUnreleasedTooltip: (elem, catLabel) => `${elem.z}. ${elem.en} (${elem.s}) · ${catLabel}${elem.radioactive ? ' [☢ Radioactive]' : ''} · Unreleased`,
      fblockLanTitle: '★ Lanthanides',
      fblockLanSub: '57 - 71 · Rare Earth Series',
      fblockActTitle: '★★ Actinides',
      fblockActSub: '89 - 103 · All Radioactive Series',
      fblockCount: '15 Elements',
      otherModelsTitle: 'Other Available Models',
      otherModelsExpand: (count) => `Click to expand (${count}) ▾`,
      otherModelsCollapse: 'Click to collapse ▴',
      otherModelsEmpty: 'No other models detected',
      otherTagCurrent: 'Active',
      otherTagAvailable: 'Open',
      otherTagLocked: 'Locked',
      effortSliderAria: 'Reasoning effort level',
      toastNoTrigger: '❌ Model selector not found',
      toastBusy: '⏳ Conversation in progress; cannot switch model right now',
      toastNoPermission: (label) => `🔒 Current account has no access to [${label}]`,
      toastModelUnauthorized: (label) => `🔒 Model [${label}] is not accessible on your current account`,
      toastSwitched: (label) => `⚡ Switched model to: ${label}`,
      toastNotFound: (label) => `⚠️ Model [${label}] not found in selector`,
      toastTierFailed: (label) => `⚠️ Failed to switch reasoning effort for [${label}]`,
      toastUnreleased: (elem) => `ℹ️ Element [${elem.en} (${elem.s})]${elem.radioactive ? ' [☢ Radioactive]' : ''} has no released model yet`,
      toastLangSwitched: '🌐 Switched language to English'
    },
    zh: {
      defaultModel: '默认模型',
      triggerTooltip: (name) => `当前模型：${name} (点击选择切换)`,
      modalTitle: '模型选择矩阵',
      modalSubtitle: '118 化学元素全周期与镧系·锕系放射性元素族 · 开放模型发光可选',
      settingsTitle: '设置',
      settingsHeader: '设置',
      settingsLangLabel: '界面语言',
      settingsLangHint: '即时切换所有界面文本与提示',
      closeEscTitle: '关闭 (Esc)',
      closeTitle: '关闭',
      legendCurrent: '当前',
      legendAvailable: '可选',
      legendUnauthorized: '无权限',
      legendRadioactive: '放射性',
      seriesActinideTooltip: '锕系元素族 (89-103) · 全放射性元素核素 · 点击定位到下方锕系展区',
      seriesLanthanideTooltip: '镧系元素族 (57-71) · 点击定位到下方镧系展区',
      radioactiveSeriesTitle: '放射性元素族',
      radioactiveNuclideTitle: '放射性核素',
      cellCurrentTooltip: (label, elem, catLabel) => `${elem.z}. ${elem.zh} (${elem.en}) · ${catLabel} · 当前模型：${label}`,
      cellAvailableTooltip: (label, elem, catLabel) => `${elem.z}. ${elem.zh} (${elem.en}) · ${catLabel} · 匹配模型：${label} (已开放 · 点击切换)`,
      cellUnauthorizedTooltip: (label, elem, catLabel) => `${elem.z}. ${elem.zh} (${elem.en}) · ${catLabel} · 匹配模型：${label} (已发布 · 当前账号暂无使用权限)`,
      cellUnreleasedTooltip: (elem, catLabel) => `${elem.z}. ${elem.zh} (${elem.en}) · ${catLabel}${elem.radioactive ? ' [☢ 放射性核素]' : ''} · 未发布`,
      fblockLanTitle: '★ 镧系元素',
      fblockLanSub: '57 - 71 · Lanthanides',
      fblockActTitle: '★★ 锕系元素',
      fblockActSub: '89 - 103 · 全放射性元素族',
      fblockCount: '15 元素',
      otherModelsTitle: '其他可用模型',
      otherModelsExpand: (count) => `点击展开 (${count}) ▾`,
      otherModelsCollapse: '点击收起 ▴',
      otherModelsEmpty: '暂未检测到其他模型',
      otherTagCurrent: '当前',
      otherTagAvailable: '可选',
      otherTagLocked: '待开放',
      effortSliderAria: '思考推理档位',
      toastNoTrigger: '❌ 未找到模型选择器',
      toastBusy: '⏳ 对话运行中，暂不可切换模型',
      toastNoPermission: (label) => `🔒 当前账号暂无 [${label}] 使用权限`,
      toastModelUnauthorized: (label) => `🔒 模型 [${label}] 当前账号暂无使用权限`,
      toastSwitched: (label) => `⚡ 已成功切换模型至：${label}`,
      toastNotFound: (label) => `⚠️ 接口中未找到模型 [${label}]`,
      toastTierFailed: (label) => `⚠️ 切换 [${label}] 档位失败`,
      toastUnreleased: (elem) => `ℹ️ 元素 [${elem.zh} ${elem.en}]${elem.radioactive ? ' [☢ 放射性元素]' : ''} 暂未发布对应模型`,
      toastLangSwitched: '🌐 界面语言已切换为简体中文'
    }
  };

  function t(key, ...args) {
    const dict = I18N[currentLang] || I18N.en;
    const entry = dict[key] !== undefined ? dict[key] : I18N.en[key];
    return typeof entry === 'function' ? entry(...args) : entry;
  }

  function getCategoryLabel(cat) {
    const dict = CAT_LABELS[currentLang] || CAT_LABELS.en;
    return dict[cat] || CAT_LABELS.en[cat] || cat || '';
  }

  function getElementDisplayName(elem) {
    return currentLang === 'zh' ? elem.zh : elem.en;
  }

  function getTierTitleText(tier) {
    if (!tier) return '';
    if (currentLang === 'zh') {
      return tier.key === 'xhigh' ? '极高 (Extra High)' : tier.zh;
    }
    return tier.name;
  }

  function getTierTickText(tier) {
    if (!tier) return '';
    return currentLang === 'zh' ? tier.zh : tier.name;
  }

  function getTickPositionStyle(idx, count) {
    if (count <= 1) return 'left: 50%; transform: translateX(-50%);';
    if (currentLang === 'en') {
      if (idx === 0) return 'left: 2px; transform: none;';
      if (idx === count - 1) return 'right: 0; left: auto; transform: none;';
    }
    const f = idx / (count - 1);
    return `left: calc(14px + (100% - 28px) * ${f}); transform: translateX(-50%);`;
  }

  let currentModelName = '';
  let matchedElementsMap = new Map(); // z -> modelInfo
  let otherModelsList = [];
  let otherExpanded = false;
  let escKeyHandler = null; // 模态框 Escape 监听器引用（用于清理，防止重复注入时泄漏）
  let suppressEscClose = false; // 合成 Escape 标志：派发关闭原生菜单的 Escape 时，抑制自身监听器误关模态框

  function isSettingsPopoverOpen() {
    const pop = document.getElementById('agy-settings-popover');
    return !!(pop && pop.classList.contains('is-open'));
  }

  function hideSettingsPopover() {
    const pop = document.getElementById('agy-settings-popover');
    const btn = document.getElementById('agy-p-settings-btn');
    if (pop) {
      pop.classList.remove('is-open');
      pop.setAttribute('aria-hidden', 'true');
    }
    if (btn) {
      btn.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    }
  }

  function showSettingsPopover() {
    hideEffortPopover();
    const pop = document.getElementById('agy-settings-popover');
    const btn = document.getElementById('agy-p-settings-btn');
    if (pop) {
      updateSettingsPopoverUI();
      pop.classList.add('is-open');
      pop.setAttribute('aria-hidden', 'false');
    }
    if (btn) {
      btn.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
    }
  }

  function toggleSettingsPopover() {
    if (isSettingsPopoverOpen()) {
      hideSettingsPopover();
    } else {
      showSettingsPopover();
    }
  }

  function updateSettingsPopoverUI() {
    const titleEl = document.getElementById('agy-settings-pop-title');
    const langLabelEl = document.getElementById('agy-settings-lang-label');
    const langHintEl = document.getElementById('agy-settings-lang-hint');
    if (titleEl) titleEl.textContent = t('settingsHeader');
    if (langLabelEl) langLabelEl.textContent = t('settingsLangLabel');
    if (langHintEl) langHintEl.textContent = t('settingsLangHint');

    const seg = document.getElementById('agy-lang-segmented');
    if (seg) {
      seg.setAttribute('aria-label', t('settingsLangLabel'));
      seg.querySelectorAll('.agy-lang-opt').forEach((btn) => {
        const active = btn.getAttribute('data-lang-opt') === currentLang;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', active ? 'true' : 'false');
      });
    }
  }

  function updateOtherModelsHintUI() {
    const hint = document.getElementById('agy-other-hint');
    if (!hint) return;
    hint.textContent = otherExpanded
      ? t('otherModelsCollapse')
      : t('otherModelsExpand', otherModelsList.length);
  }

  function applyModalI18n() {
    const overlay = document.getElementById('agy-periodic-modal-overlay');
    if (overlay) overlay.setAttribute('data-lang', currentLang);

    const titleEl = document.getElementById('agy-p-title');
    const subtitleEl = document.getElementById('agy-p-subtitle');
    const settingsBtn = document.getElementById('agy-p-settings-btn');
    const closeBtn = document.getElementById('agy-p-close');
    const otherTitleEl = document.getElementById('agy-other-title-text');

    if (titleEl) titleEl.textContent = t('modalTitle');
    if (subtitleEl) subtitleEl.textContent = t('modalSubtitle');
    if (settingsBtn) {
      settingsBtn.title = t('settingsTitle');
      settingsBtn.setAttribute('aria-label', t('settingsTitle'));
    }
    if (closeBtn) {
      closeBtn.title = t('closeEscTitle');
      closeBtn.setAttribute('aria-label', t('closeEscTitle'));
    }
    if (otherTitleEl) otherTitleEl.textContent = t('otherModelsTitle');

    const legend = document.getElementById('agy-p-legend');
    if (legend) {
      legend.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (key) el.textContent = t(key);
      });
    }

    updateSettingsPopoverUI();
    updateOtherModelsHintUI();
  }

  function applyLanguageLive(silent = false) {
    applyModalI18n();
    updateTriggerButton();
    renderAll();

    const effortPopover = document.getElementById('agy-effort-popover');
    if (effortPopover && effortPopover.style.display !== 'none' && typeof effortPopover.__refreshI18n === 'function') {
      effortPopover.__refreshI18n();
    }

    if (!silent) {
      showToast(t('toastLangSwitched'), 'info');
    }
  }

  function setLang(nextLang, silent = false) {
    const normalized = nextLang === 'zh' ? 'zh' : 'en';
    if (normalized === currentLang) {
      updateSettingsPopoverUI();
      return currentLang;
    }
    currentLang = normalized;
    try {
      if (window.localStorage) window.localStorage.setItem(LANG_STORAGE_KEY, currentLang);
    } catch (_) {}
    applyLanguageLive(silent);
    return currentLang;
  }

  // 动态探查 Antigravity 原生 React 状态中的 live 模型列表与选择器
  function getLiveModelInfo() {
    const trigger = document.querySelector('button[data-testid="model-selector-trigger"]');
    if (!trigger) return null;
    const keys = Object.keys(trigger);
    const reactKey = keys.find(k => k.startsWith('__reactFiber')) || keys.find(k => k.startsWith('__reactProps'));
    if (!reactKey) return null;

    let fiber = trigger[reactKey];
    while (fiber) {
      // fiber 节点从 memoizedProps 取属性；__reactProps 回退时对象本身就是 props，
      // modelOptions 直接位于其自身，必须同时兼容两种结构，否则回退分支永远失效
      const props = fiber.memoizedProps || fiber;
      if (props && props.modelOptions) {
        return {
          modelOptions: props.modelOptions,
          selectedModel: props.selectedModel,
          setSelectedModel: props.setSelectedModel
        };
      }
      fiber = fiber.return;
    }
    return null;
  }

  // 解析模型标签中的基础名称与档位（如 Gemini 4 Hydrogen (High) -> base: Gemini 4 Hydrogen, tier: High）
  function parseModelLabel(rawLabel) {
    if (!rawLabel) return { base: '', tier: null, raw: '' };
    const str = String(rawLabel).trim();
    const isGemini = /gemini/i.test(str);
    if (isGemini) {
      const effortRegex = /\s*(?:\((Low|Medium|High|XHigh|Extra High)\)|(Low|Medium|High|XHigh|Extra High))$/i;
      const match = str.match(effortRegex);
      if (match) {
        const tier = match[1] || match[2];
        const base = str.replace(effortRegex, '').trim();
        return { base, tier, raw: str };
      }
    }
    return { base: str, tier: null, raw: str };
  }

  // 动态匹配模型名称与周期表 118 元素实体
  function findMatchingElement(modelName) {
    if (!modelName) return null;
    const norm = modelName.toLowerCase();
    // 1. 优先按英文全称作为独立单词边界匹配（如 hydrogen, neon, argon, carbon）
    for (const elem of ALL_ELEMENTS) {
      if (!elem.en) continue;
      const regex = new RegExp(`(^|[^a-z0-9])${elem.en.toLowerCase()}([^a-z0-9]|$)`, 'i');
      if (regex.test(norm)) {
        return elem;
      }
    }
    // 2. 按中文汉字单字匹配（如 氢, 氖, 氩, 碳 等）
    for (const elem of ALL_ELEMENTS) {
      if (elem.zh && modelName.includes(elem.zh)) {
        return elem;
      }
    }
    return null;
  }

  // 获取当前活跃模型文本
  function getCurrentActiveModel() {
    const live = getLiveModelInfo();
    if (live && live.selectedModel?.label) {
      currentModelName = live.selectedModel.label.trim();
      return currentModelName;
    }
    const nativeTrigger = document.querySelector('button[data-testid="model-selector-trigger"]');
    if (nativeTrigger) {
      const label = nativeTrigger.getAttribute('data-model-label');
      const text = (label || nativeTrigger.innerText || '').trim().replace(/\s+/g, ' ');
      if (text) currentModelName = text;
    }
    return currentModelName;
  }

  // 动态全息计算元素与模型对应映射（实时探查宿主模型，彻底告别写死锁死）
  function initModelMappings() {
    matchedElementsMap.clear();
    const otherMap = new Map();
    const discoveredElemModels = new Map();

    const live = getLiveModelInfo();
    const liveOptions = live?.modelOptions ? Array.from(live.modelOptions) : [];

    const liveBaseMap = new Map();
    if (liveOptions.length > 0) {
      liveOptions.forEach(opt => {
        const rawLabel = opt.label || '';
        const { base, tier } = parseModelLabel(rawLabel);
        const isAvail = !opt.disabled;

        if (!liveBaseMap.has(base)) {
          liveBaseMap.set(base, {
            base,
            available: isAvail,
            tiers: new Set(),
            rawOptions: []
          });
        }
        const entry = liveBaseMap.get(base);
        if (isAvail) entry.available = true;
        if (tier) entry.tiers.add(tier);
        entry.rawOptions.push(opt);
      });
    }

    // 处理 live 提取出来的模型
    liveBaseMap.forEach((entry, base) => {
      const elem = findMatchingElement(base);
      const hasEffort = entry.tiers.size > 1 || entry.rawOptions.some(o => o.supportsThoughtCirculation || o.supportsEffort);

      if (elem) {
        discoveredElemModels.set(elem.z, {
          label: base,
          rawLabel: base,
          available: entry.available,
          hasEffort,
          tiers: Array.from(entry.tiers),
          elemEn: elem.en,
          elemZh: elem.zh,
          isOther: false,
          rawOptions: entry.rawOptions
        });
      } else {
        otherMap.set(base, {
          label: base,
          rawLabel: base,
          available: entry.available,
          hasEffort,
          tiers: Array.from(entry.tiers),
          isOther: true,
          rawOptions: entry.rawOptions
        });
      }
    });

    // 目录补全：补充 CATALOG_ELEMENT_MODELS 中尚未在 liveOptions 中出现的已知 Gemini 4 元素模型
    const catalogCurrent = getCurrentActiveModel();
    CATALOG_ELEMENT_MODELS.forEach(cat => {
      const elem = ALL_ELEMENTS.find(e => e.en.toLowerCase() === cat.elemEn.toLowerCase() || e.zh === cat.elemZh);
      if (elem && !discoveredElemModels.has(elem.z)) {
        const isCurrentActive = catalogCurrent.toLowerCase().includes(cat.elemEn.toLowerCase()) || catalogCurrent.includes(cat.elemZh);

        discoveredElemModels.set(elem.z, {
          label: cat.label,
          rawLabel: cat.label,
          available: isCurrentActive ? true : false,
          hasEffort: cat.hasEffort || false,
          elemEn: cat.elemEn,
          elemZh: cat.elemZh,
          isOther: false,
          rawOptions: []
        });
      }
    });

    // 兜底“其他模型”（防止冷启动未加载 fiber）
    if (otherMap.size === 0) {
      const DEFAULT_OTHER = [
        { label: 'Gemini 3.8 Flash', available: true, isOther: true, hasEffort: true },
        { label: 'Claude Sonnet 4.6 (Thinking)', available: true, isOther: true },
        { label: 'Claude Opus 4.6 (Thinking)', available: true, isOther: true },
        { label: 'GPT-OSS 120B (Medium)', available: true, isOther: true }
      ];
      DEFAULT_OTHER.forEach(m => otherMap.set(m.label, m));
    }

    matchedElementsMap = discoveredElemModels;
    otherModelsList = Array.from(otherMap.values());
  }

  // 模拟完整指针与点击事件（完美适配 React / Radix 内部事件监听）
  function simulateFullClick(el) {
    if (!el) return;
    const opts = { bubbles: true, cancelable: true, view: window };
    el.dispatchEvent(new PointerEvent('pointerdown', opts));
    el.dispatchEvent(new MouseEvent('mousedown', opts));
    el.dispatchEvent(new PointerEvent('pointerup', opts));
    el.dispatchEvent(new MouseEvent('mouseup', opts));
    el.click();
  }

  // 轮询等待选择器出现（原生菜单为异步渲染，固定短等待可能错过挂载时机）
  async function waitForSelector(selector, timeout = 1000, interval = 50) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const el = document.querySelector(selector);
      if (el) return el;
      await new Promise(r => setTimeout(r, interval));
    }
    return null;
  }

  // 静默执行模型切换（彻底屏蔽原生菜单弹出，优先原生 React 状态切换，带状态锁定检查与真实校验）
  window.__selectRealModel = async function (targetLabel) {
    const nativeTrigger = document.querySelector('button[data-testid="model-selector-trigger"]');
    if (!nativeTrigger) {
      showToast(t('toastNoTrigger'), 'error');
      return false;
    }

    if (nativeTrigger.disabled || nativeTrigger.hasAttribute('disabled')) {
      showToast(t('toastBusy'), 'warning');
      return false;
    }

    const live = getLiveModelInfo();
    if (live && typeof live.setSelectedModel === 'function' && live.modelOptions) {
      const targetNorm = targetLabel.toLowerCase();
      const options = Array.from(live.modelOptions);
      const match = options.find(opt => (opt.label || '').toLowerCase() === targetNorm) ||
                    options.find(opt => {
                      const l = (opt.label || '').toLowerCase();
                      return l && (l.includes(targetNorm) || targetNorm.includes(l));
                    });

      if (match) {
        if (match.disabled) {
          showToast(t('toastNoPermission', targetLabel), 'warning');
          return false;
        }
        live.setSelectedModel(match);
        await new Promise(r => setTimeout(r, 80));
        const afterLive = getLiveModelInfo();
        // 兼容 selectedModel 为对象或纯字符串两种结构，避免验证误判导致走脆弱的 DOM 回退
        const sm = afterLive?.selectedModel;
        const verified = (sm && typeof sm === 'object' && (sm.value === match.value || sm.label === match.label)) ||
                         sm === match.value || sm === match.label;
        if (verified) {
          getCurrentActiveModel();
          updateTriggerButton();
          showToast(t('toastSwitched', match.label), 'success');
          closeModal();
          return true;
        }
      }
    }

    // 开启全局原生菜单抑制，禁止其显示在屏幕任何位置
    document.body.classList.add('agy-suppress-native-menu');

    // 临时在可视区域之外点击以触发 Base UI 菜单加载
    const oldStyle = nativeTrigger.getAttribute('style') || '';
    nativeTrigger.setAttribute('style', 'position:fixed !important; bottom:0 !important; left:0 !important; opacity:0 !important; pointer-events:none !important;');

    simulateFullClick(nativeTrigger);
    // 原生菜单异步挂载，轮询等待菜单项出现而非固定短等待
    await waitForSelector('[role="menuitem"]', 1000);

    const menuItems = Array.from(document.querySelectorAll('[role="menuitem"]'));
    const targetNorm = targetLabel.toLowerCase();
    const target = menuItems.find(it => {
      const label = (it.getAttribute('data-model-label') || it.getAttribute('data-model-base') || it.textContent || it.innerText || '').toLowerCase();
      if (label.includes(targetNorm)) return true;
      if (targetNorm.includes('flash') && label.includes('flash')) return true;
      if (targetNorm.includes('sonnet') && label.includes('sonnet')) return true;
      if (targetNorm.includes('opus') && label.includes('opus')) return true;
      if (targetNorm.includes('gpt-oss') && label.includes('gpt-oss')) return true;
      if (targetNorm.includes('neon') && label.includes('neon')) return true;
      if (targetNorm.includes('carbon') && label.includes('carbon')) return true;
      if (targetNorm.includes('argon') && label.includes('argon')) return true;
      if (targetNorm.includes('hydrogen') && label.includes('hydrogen')) return true;
      return false;
    });

    let success = false;
    if (!target) {
      suppressEscClose = true;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
      showToast(t('toastNotFound', targetLabel), 'warning');
    } else {
      const isDisabled = target.hasAttribute('data-disabled') || target.getAttribute('aria-disabled') === 'true' || target.innerText.includes('Unavailable');
      if (isDisabled) {
        suppressEscClose = true;
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
        showToast(t('toastNoPermission', targetLabel), 'warning');
      } else {
        simulateFullClick(target);
        success = true;
        showToast(t('toastSwitched', targetLabel), 'success');
      }
    }

    await new Promise(r => setTimeout(r, 80));
    nativeTrigger.setAttribute('style', oldStyle);
    document.body.classList.remove('agy-suppress-native-menu');

    if (success) {
      closeModal();
      setTimeout(() => {
        getCurrentActiveModel();
        updateTriggerButton();
      }, 200);
    }

    return success;
  };

  function matchesTier(label, tierKey) {
    const l = (label || '').toLowerCase();
    const t = tierKey.toLowerCase();
    if (t === 'xhigh' || t === 'extra high') {
      return /\(xhigh\)|\bxhigh\b|extra\s*high/i.test(l);
    }
    if (t === 'high') {
      return (/\(high\)/i.test(l) || /\bhigh\b/i.test(l)) && !/xhigh|extra\s*high/i.test(l);
    }
    return new RegExp(`\(${t}\)|\b${t}\b`, 'i').test(l);
  }

  // 带有思考能级（动态支持 Low / Medium / High / XHigh）的模型切换（优先原生 React 状态切换，带状态锁定检查与真实校验）
  window.__selectModelWithEffort = async function (modelBase, effortTier) {
    const nativeTrigger = document.querySelector('button[data-testid="model-selector-trigger"]');
    if (!nativeTrigger) {
      showToast(t('toastNoTrigger'), 'error');
      return false;
    }

    if (nativeTrigger.disabled || nativeTrigger.hasAttribute('disabled')) {
      showToast(t('toastBusy'), 'warning');
      hideEffortPopover();
      return false;
    }

    const live = getLiveModelInfo();
    if (live && typeof live.setSelectedModel === 'function' && live.modelOptions) {
      const baseNorm = modelBase.toLowerCase();
      const options = Array.from(live.modelOptions);

      const match = options.find(opt => {
        const l = (opt.label || '').toLowerCase();
        const hasBase = l.includes(baseNorm) || (baseNorm.includes('hydrogen') && l.includes('hydrogen')) || (baseNorm.includes('flash') && l.includes('flash'));
        return hasBase && matchesTier(l, effortTier);
      }) || options.find(opt => {
        const l = (opt.label || '').toLowerCase();
        return l.includes(baseNorm);
      });

      if (match) {
        if (match.disabled) {
          showToast(t('toastNoPermission', modelBase), 'warning');
          return false;
        }
        live.setSelectedModel(match);
        await new Promise(r => setTimeout(r, 80));
        const afterLive = getLiveModelInfo();
        // 兼容 selectedModel 为对象或纯字符串两种结构，避免验证误判导致走脆弱的 DOM 回退
        const sm = afterLive?.selectedModel;
        const verified = (sm && typeof sm === 'object' && (sm.value === match.value || sm.label === match.label)) ||
                         sm === match.value || sm === match.label;
        if (verified) {
          getCurrentActiveModel();
          updateTriggerButton();
          showToast(t('toastSwitched', match.label), 'success');
          hideEffortPopover();
          closeModal();
          return true;
        }
      }
    }

    document.body.classList.add('agy-suppress-native-menu');
    const oldStyle = nativeTrigger.getAttribute('style') || '';
    nativeTrigger.setAttribute('style', 'position:fixed !important; bottom:0 !important; left:0 !important; opacity:0 !important; pointer-events:none !important;');

    simulateFullClick(nativeTrigger);
    // 原生菜单异步挂载，轮询等待菜单项出现而非固定短等待
    await waitForSelector('[data-testid="model-selector-effort-group"]', 1000);

    let success = false;
    const effortGroup = document.querySelector('[data-testid="model-selector-effort-group"]')?.closest('[role="menuitem"]');
    if (effortGroup) {
      effortGroup.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight', bubbles: true }));
      // 档位子菜单异步展开，轮询等待选项出现
      await waitForSelector('[data-testid="model-selector-effort-option"]', 1000);

      const tNorm = effortTier.toLowerCase();
      let optSpan = document.querySelector(`[data-testid="model-selector-effort-option"][data-effort="${tNorm}"]`);
      if (!optSpan && tNorm === 'xhigh') {
        optSpan = document.querySelector(`[data-testid="model-selector-effort-option"][data-effort="extra_high"], [data-testid="model-selector-effort-option"][data-effort="extra-high"]`);
      }
      const targetOption = optSpan?.closest('[role="menuitemradio"]') || optSpan;
      if (targetOption) {
        simulateFullClick(targetOption);
        if (optSpan && optSpan !== targetOption) simulateFullClick(optSpan);
        success = true;
        const tierMeta = TIER_CATALOG[tNorm];
        const tierLabel = tierMeta
          ? getTierTickText(tierMeta)
          : (tNorm === 'xhigh' ? 'Extra High' : (effortTier.charAt(0).toUpperCase() + effortTier.slice(1).toLowerCase()));
        showToast(t('toastSwitched', `${modelBase} (${tierLabel})`), 'success');
      }
    }

    if (!success) {
      suppressEscClose = true;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
      showToast(t('toastTierFailed', modelBase), 'warning');
    }

    await new Promise(r => setTimeout(r, 80));
    nativeTrigger.setAttribute('style', oldStyle);
    document.body.classList.remove('agy-suppress-native-menu');

    hideEffortPopover();
    if (success) {
      closeModal();
      setTimeout(() => {
        getCurrentActiveModel();
        updateTriggerButton();
      }, 200);
    }

    return success;
  };

  // 动态能级元数据目录（支持 Low / Medium / High / Extra High 等任意动态发现档位）
  const TIER_CATALOG = {
    low:    { key: 'low',    name: 'Low',        zh: '低',   order: 1, color: '#64748b', fillColor: '#64748b' },
    medium: { key: 'medium', name: 'Medium',     zh: '中',   order: 2, color: '#0284c7', fillColor: '#0284c7' },
    high:   { key: 'high',   name: 'High',       zh: '高',   order: 3, color: '#2563eb', fillColor: '#2563eb' },
    xhigh:  { key: 'xhigh',  name: 'Extra High', zh: '极高', order: 4, color: '#7c3aed', fillColor: '#7c3aed' }
  };

  function getModelTiers(modelName) {
    let foundModel = null;
    for (const m of matchedElementsMap.values()) {
      if (m.label === modelName) { foundModel = m; break; }
    }
    if (!foundModel) {
      foundModel = otherModelsList.find(m => m.label === modelName);
    }

    const rawTiers = [];
    if (foundModel && Array.isArray(foundModel.tiers) && foundModel.tiers.length > 0) {
      foundModel.tiers.forEach(t => {
        const norm = t.toLowerCase().replace(/\s+/g, '');
        const key = (norm === 'extrahigh' || norm === 'xhigh') ? 'xhigh' : norm;
        if (TIER_CATALOG[key]) {
          rawTiers.push({ ...TIER_CATALOG[key], rawTier: t });
        } else {
          rawTiers.push({ key, name: t, zh: t, order: 10, color: '#2563eb', fillColor: '#2563eb', rawTier: t });
        }
      });
    }

    const unique = [];
    const seen = new Set();
    rawTiers.sort((a, b) => a.order - b.order).forEach(t => {
      if (!seen.has(t.key)) {
        seen.add(t.key);
        unique.push(t);
      }
    });

    if (unique.length === 0) {
      return [
        { ...TIER_CATALOG.low },
        { ...TIER_CATALOG.medium },
        { ...TIER_CATALOG.high }
      ];
    }
    return unique;
  }

  let currentEffortModel = '';
  let currentActiveTiers = [];
  let currentTierIdx = 1;

  // 创建激发态思考能级滑块气泡（动态适配不同模型的档位数：3 档或 4 档 Extra High）
  function createEffortPopover(tiers) {
    let popover = document.getElementById('agy-effort-popover');
    if (popover) {
      popover.remove();
    }

    currentActiveTiers = tiers && tiers.length > 0 ? tiers : [
      { ...TIER_CATALOG.low },
      { ...TIER_CATALOG.medium },
      { ...TIER_CATALOG.high }
    ];
    const count = currentActiveTiers.length;

    const dotsHtml = currentActiveTiers.map((_, i) => {
      const f = count > 1 ? i / (count - 1) : 0;
      return `<div class="agy-pill-dot" data-tier="${i}" style="left: calc(14px + (100% - 28px) * ${f});"></div>`;
    }).join('');

    const ticksHtml = currentActiveTiers.map((tier, i) => {
      return `<span class="pill-tick-label" data-tier="${i}" style="${getTickPositionStyle(i, count)}">${getTierTickText(tier)}</span>`;
    }).join('');

    popover = document.createElement('div');
    popover.id = 'agy-effort-popover';
    popover.className = 'agy-effort-popover';
    popover.style.display = 'none';
    popover.innerHTML = `
      <!-- 顶栏：左闪电、中当前档位与模型名、右关闭 -->
      <div class="agy-popover-top-row">
        <div class="agy-popover-icon-col">
          <svg class="agy-popover-bolt" id="agy-popover-bolt" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
          </svg>
        </div>
        <div class="agy-popover-center-col">
          <div class="agy-popover-tier-title" id="agy-effort-tier-title"></div>
          <div class="agy-popover-model-sub">
            <span id="agy-effort-model-title">Gemini 3.8 Flash</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </div>
        </div>
        <button class="agy-popover-close" id="agy-effort-close" type="button" title="${t('closeTitle')}" aria-label="${t('closeTitle')}">✕</button>
      </div>

      <!-- 一体化宽胶囊滑轨 (Pill Slider Bar) -->
      <div class="agy-pill-slider-container">
        <div class="agy-pill-track" id="agy-tier-track-base">
          <div class="agy-pill-fill" id="agy-tier-track-fill"></div>
          ${dotsHtml}
          <div class="agy-pill-thumb" id="agy-tier-thumb" tabindex="0" role="slider" aria-label="${t('effortSliderAria')}" aria-valuemin="0" aria-valuemax="${Math.max(0, count - 1)}"></div>
        </div>
        <div class="agy-pill-ticks">
          ${ticksHtml}
        </div>
      </div>
    `;
    document.body.appendChild(popover);
    // 切换代次令牌：气泡关闭或重建时递增，使已排定的延迟切换失效，
    // 避免用户关闭气泡后 180ms 仍被意外切换模型
    popover.__switchToken = 0;

    // 绑定关闭按钮与内部防冒泡
    document.getElementById('agy-effort-close').onclick = (e) => {
      e.stopPropagation();
      hideEffortPopover();
    };
    popover.onclick = (e) => {
      e.stopPropagation();
    };

    const thumb = document.getElementById('agy-tier-thumb');
    const trackBase = document.getElementById('agy-tier-track-base');
    const trackFill = document.getElementById('agy-tier-track-fill');
    const tierTitle = document.getElementById('agy-effort-tier-title');
    const boltIcon = document.getElementById('agy-popover-bolt');

    let isDragging = false;

    function applyTierUI(idx) {
      const safeIdx = Math.max(0, Math.min(count - 1, idx));
      currentTierIdx = safeIdx;
      const tier = currentActiveTiers[safeIdx];
      tierTitle.textContent = getTierTitleText(tier);
      tierTitle.style.color = tier.color;
      boltIcon.style.color = tier.color;
      trackFill.style.background = tier.fillColor;
      thumb.setAttribute('aria-valuenow', String(safeIdx));
      thumb.setAttribute('aria-valuetext', getTierTitleText(tier));

      const f = count > 1 ? safeIdx / (count - 1) : 0;
      thumb.style.left = `calc(14px + (100% - 28px) * ${f})`;
      trackFill.style.width = `calc(28px + (100% - 28px) * ${f})`;

      popover.querySelectorAll('.agy-pill-dot').forEach((dot) => {
        const dIdx = parseInt(dot.getAttribute('data-tier'), 10);
        dot.classList.toggle('is-active-fill', safeIdx >= dIdx);
      });

      popover.querySelectorAll('.pill-tick-label').forEach((label) => {
        const lIdx = parseInt(label.getAttribute('data-tier'), 10);
        label.classList.toggle('is-active', safeIdx === lIdx);
        label.style.color = safeIdx === lIdx ? tier.color : '';
      });
    }

    popover.__refreshI18n = () => {
      const closeBtn = popover.querySelector('#agy-effort-close');
      if (closeBtn) {
        closeBtn.title = t('closeTitle');
        closeBtn.setAttribute('aria-label', t('closeTitle'));
      }
      thumb.setAttribute('aria-label', t('effortSliderAria'));
      popover.querySelectorAll('.pill-tick-label').forEach((label) => {
        const lIdx = parseInt(label.getAttribute('data-tier'), 10);
        const tier = currentActiveTiers[lIdx];
        if (!tier) return;
        label.textContent = getTierTickText(tier);
        label.setAttribute('style', getTickPositionStyle(lIdx, count));
      });
      applyTierUI(currentTierIdx);
    };

    function snapToTier(targetIdx, triggerChange = true) {
      const safeIdx = Math.max(0, Math.min(count - 1, targetIdx));
      thumb.style.transition = 'left 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)';
      trackFill.style.transition = 'width 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.2s ease';
      applyTierUI(safeIdx);

      if (triggerChange && currentEffortModel) {
        const token = popover.__switchToken;
        setTimeout(() => {
          // 气泡已关闭或重建（代次变化）时，放弃本次延迟切换
          if (popover.__switchToken !== token) return;
          window.__selectModelWithEffort(currentEffortModel, currentActiveTiers[safeIdx].key);
        }, 180);
      }
    }
    popover.__snapToTier = snapToTier;

    // 点击刻度圆点或标签直接吸附
    popover.querySelectorAll('.agy-pill-dot, .pill-tick-label').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = parseInt(el.getAttribute('data-tier'), 10);
        if (!isNaN(idx)) {
          snapToTier(idx, true);
        }
      });
    });

    function onPointerDown(e) {
      e.stopPropagation();
      isDragging = true;
      try {
        thumb.setPointerCapture(e.pointerId);
      } catch (_) {}
      thumb.classList.add('is-dragging');
      thumb.style.transition = 'none';
      trackFill.style.transition = 'none';
      handleMove(e);
    }

    function handleMove(e) {
      if (!isDragging) return;
      const rect = trackBase.getBoundingClientRect();
      const rawX = e.clientX - rect.left - 14;
      const available = rect.width - 28;
      const ratio = available > 0 ? Math.max(0, Math.min(1, rawX / available)) : 0;

      thumb.style.left = `calc(14px + (100% - 28px) * ${ratio})`;
      trackFill.style.width = `calc(28px + (100% - 28px) * ${ratio})`;

      const previewIdx = count > 1 ? Math.round(ratio * (count - 1)) : 0;
      const pTier = currentActiveTiers[previewIdx];
      tierTitle.textContent = getTierTitleText(pTier);
      tierTitle.style.color = pTier.color;
      boltIcon.style.color = pTier.color;
      trackFill.style.background = pTier.fillColor;

      popover.querySelectorAll('.agy-pill-dot').forEach((dot) => {
        const dIdx = parseInt(dot.getAttribute('data-tier'), 10);
        dot.classList.toggle('is-active-fill', previewIdx >= dIdx);
      });
      popover.querySelectorAll('.pill-tick-label').forEach((label) => {
        const lIdx = parseInt(label.getAttribute('data-tier'), 10);
        label.classList.toggle('is-active', previewIdx === lIdx);
        label.style.color = previewIdx === lIdx ? pTier.color : '';
      });
    }

    function onPointerUp(e) {
      if (!isDragging) return;
      isDragging = false;
      thumb.classList.remove('is-dragging');
      try {
        thumb.releasePointerCapture(e.pointerId);
      } catch (_) {}

      const rect = trackBase.getBoundingClientRect();
      const rawX = e.clientX - rect.left - 14;
      const available = rect.width - 28;
      const ratio = available > 0 ? Math.max(0, Math.min(1, rawX / available)) : 0;
      const snapIdx = count > 1 ? Math.round(ratio * (count - 1)) : 0;
      snapToTier(snapIdx, true);
    }

    thumb.addEventListener('pointerdown', onPointerDown);
    thumb.addEventListener('pointermove', handleMove);
    thumb.addEventListener('pointerup', onPointerUp);
    thumb.addEventListener('pointercancel', onPointerUp);

    // 键盘支持：role="slider" 的滑块必须响应方向键（无障碍）
    thumb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        snapToTier(currentTierIdx - 1, true);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        snapToTier(currentTierIdx + 1, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        snapToTier(0, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        snapToTier(count - 1, true);
      }
    });

    // 点击轨道空白处吸附
    trackBase.addEventListener('click', (e) => {
      if (e.target === thumb || thumb.contains(e.target)) return;
      e.stopPropagation();
      const rect = trackBase.getBoundingClientRect();
      const rawX = e.clientX - rect.left - 14;
      const available = rect.width - 28;
      const ratio = available > 0 ? Math.max(0, Math.min(1, rawX / available)) : 0;
      const clickIdx = count > 1 ? Math.round(ratio * (count - 1)) : 0;
      snapToTier(clickIdx, true);
    });

    return popover;
  }

  function showEffortPopover(anchorEl, modelName) {
    hideSettingsPopover();
    const tiers = getModelTiers(modelName);
    const popover = createEffortPopover(tiers);
    currentEffortModel = modelName;
    document.getElementById('agy-effort-model-title').textContent = modelName;

    const rect = anchorEl.getBoundingClientRect();
    const popWidth = 320; // 与 CSS .agy-effort-popover 的 width: 320px 保持一致
    let left = rect.left + rect.width / 2;
    left = Math.max(popWidth / 2 + 16, Math.min(window.innerWidth - popWidth / 2 - 16, left));

    let top = rect.top - 14;
    let isBelow = false;
    // 先设为可见再测量实际高度，按真实尺寸判断向上/向下是否溢出视口，
    // 避免锚点靠近视口底部时气泡被裁切、靠近顶部时向上溢出
    popover.style.left = `${left}px`;
    popover.style.display = 'flex';
    const popH = popover.offsetHeight || 0;
    const margin = 8;
    if (top - popH < margin) {
      // 向上展开会超出视口顶部，改为向下
      const belowTop = rect.bottom + 14;
      if (belowTop + popH <= window.innerHeight - margin) {
        top = belowTop;
        isBelow = true;
      } else {
        // 上下均放不下：向上展开并贴顶
        top = margin + popH;
        isBelow = false;
      }
    }

    popover.style.top = `${top}px`;
    popover.classList.toggle('is-below', isBelow);

    let initialTierIdx = tiers.findIndex(t => t.key === 'medium');
    if (initialTierIdx < 0) initialTierIdx = 0;

    const normModel = modelName.toLowerCase();
    const normCurrent = currentModelName.toLowerCase();
    if (normModel && normCurrent.includes(normModel)) {
      if (/xhigh|extra\s*high|极高|超高/i.test(normCurrent)) {
        const idx = tiers.findIndex(t => t.key === 'xhigh');
        if (idx >= 0) initialTierIdx = idx;
      } else if (/\bhigh\b|高/i.test(normCurrent)) {
        const idx = tiers.findIndex(t => t.key === 'high');
        if (idx >= 0) initialTierIdx = idx;
      } else if (/\blow\b|低/i.test(normCurrent)) {
        const idx = tiers.findIndex(t => t.key === 'low');
        if (idx >= 0) initialTierIdx = idx;
      } else if (/\bmedium\b|中/i.test(normCurrent)) {
        const idx = tiers.findIndex(t => t.key === 'medium');
        if (idx >= 0) initialTierIdx = idx;
      }
    }

    if (popover.__snapToTier) {
      popover.__snapToTier(initialTierIdx, false);
    }
  }

  function hideEffortPopover() {
    const popover = document.getElementById('agy-effort-popover');
    if (popover) {
      // 递增代次，使已排定的延迟档位切换失效（用户关闭气泡即视为取消）
      popover.__switchToken = (popover.__switchToken || 0) + 1;
      popover.style.display = 'none';
    }
  }

  // Toast 提示条
  function showToast(msg, type = 'info') {
    let toast = document.getElementById('agy-model-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'agy-model-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.className = `agy-model-toast agy-toast-${type} show`;
    clearTimeout(toast.__t);
    toast.__t = setTimeout(() => {
      toast.classList.remove('show');
    }, 2600);
  }

  // 注入亮色紧凑样式
  function injectStyles() {
    const oldStyle = document.getElementById('agy-light-periodic-styles');
    if (oldStyle) oldStyle.remove();
    const style = document.createElement('style');
    style.id = 'agy-light-periodic-styles';
    style.textContent = `
      /* 隐藏原生选择器，采用精确定位尺寸收缩，杜绝 (0,0) 左上角异常与残留占位 */
      button[data-testid="model-selector-trigger"] {
        position: absolute !important;
        opacity: 0 !important;
        pointer-events: none !important;
        width: 0 !important;
        height: 0 !important;
        padding: 0 !important;
        margin: 0 !important;
        border: 0 !important;
        overflow: hidden !important;
        clip: rect(0, 0, 0, 0) !important;
      }
      #agy-elements-trigger-btn {
        display: none !important;
      }

      /* 抑制原生官方弹出菜单，杜绝在屏幕任何角落（尤其左上角）闪烁 */
      body.agy-suppress-native-menu [role="menu"],
      body.agy-suppress-native-menu [data-radix-popper-content-wrapper],
      body.agy-suppress-native-menu [data-floating-ui-portal] {
        position: fixed !important;
        top: -9999px !important;
        left: -9999px !important;
        opacity: 0 !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }

      /* 统一触发按钮（以当前模型命名） */
      .agy-unified-model-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 28px;
        padding: 0 10px 0 6px;
        border-radius: 9999px;
        background: #ffffff;
        border: 1px solid #cbd5e1;
        color: #0f172a;
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
        user-select: none;
        outline: none;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
      }
      .agy-unified-model-btn:hover {
        background: #f8fafc;
        border-color: #0284c7;
        box-shadow: 0 0 10px rgba(2, 132, 199, 0.25);
        color: #0369a1;
      }
      .agy-unified-model-btn .elem-badge {
        font-size: 10px;
        font-weight: 800;
        padding: 1px 5px;
        border-radius: 5px;
        background: linear-gradient(135deg, #0ea5e9, #38bdf8);
        color: #ffffff;
      }
      .agy-unified-model-btn .model-label-text {
        max-width: 220px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      /* 模态浮窗（全景亮色高质感 HUD，紧凑自适应居中） */
      #agy-periodic-modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.48);
        backdrop-filter: blur(8px);
        z-index: 999999;
        display: none !important;
        align-items: center;
        justify-content: center;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      }
      #agy-periodic-modal-overlay.active {
        display: flex !important;
        opacity: 1 !important;
        visibility: visible !important;
        pointer-events: auto !important;
      }
      .agy-periodic-dialog {
        width: 96vw;
        max-width: 1580px;
        max-height: 92vh;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 20px;
        box-shadow: 0 25px 60px rgba(15, 23, 42, 0.22), 0 0 35px rgba(14, 165, 233, 0.2);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif;
        color: #0f172a;
        transform: scale(0.95) translateY(16px);
        opacity: 0;
        transition: transform 0.28s cubic-bezier(0.34, 1.45, 0.64, 1), opacity 0.22s ease;
      }
      #agy-periodic-modal-overlay.active .agy-periodic-dialog {
        transform: scale(1) translateY(0) !important;
        opacity: 1 !important;
      }

      /* 顶栏 */
      .agy-p-header {
        padding: 14px 26px;
        background: #f8fafc;
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        flex-shrink: 0;
        position: relative;
        z-index: 30;
      }
      .agy-p-header-title {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }
      .agy-p-header-title svg {
        flex-shrink: 0;
      }
      .agy-p-header-title h3 {
        margin: 0;
        font-size: 20px;
        font-weight: 700;
        color: #0f172a;
        white-space: nowrap;
      }
      .agy-p-header-title span {
        font-size: 13.5px;
        color: #64748b;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .agy-p-header-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .agy-p-legend {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-right: 6px;
        padding: 4px 11px;
        border-radius: 9999px;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
      }
      .agy-legend-item {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 11.5px;
        font-weight: 600;
        color: #475569;
        white-space: nowrap;
        user-select: none;
      }
      .agy-legend-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        display: inline-block;
      }
      .agy-legend-dot.dot-current {
        background: #eab308;
        box-shadow: 0 0 5px rgba(234, 179, 8, 0.65);
      }
      .agy-legend-dot.dot-avail {
        background: #10b981;
        box-shadow: 0 0 5px rgba(16, 185, 129, 0.55);
      }
      .agy-legend-dot.dot-locked {
        background: #f97316;
      }
      .agy-legend-rad {
        font-size: 12px;
        line-height: 1;
        color: #d97706;
        font-weight: 800;
      }
      @media (max-width: 1180px) {
        .agy-p-legend {
          display: none;
        }
      }
      .agy-settings-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
      }
      .agy-p-settings-btn {
        width: 34px;
        height: 34px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        border: 1px solid transparent;
        color: #64748b;
        cursor: pointer;
        border-radius: 9px;
        padding: 0;
        transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
        outline: none;
      }
      .agy-p-settings-btn:hover {
        background: #e0f2fe;
        color: #0284c7;
        border-color: #bae6fd;
      }
      .agy-p-settings-btn.is-open {
        background: #e0f2fe;
        color: #0284c7;
        border-color: #7dd3fc;
        box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.14);
      }
      .agy-gear-icon {
        transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .agy-p-settings-btn.is-open .agy-gear-icon {
        transform: rotate(45deg);
      }
      .agy-settings-popover {
        position: absolute;
        top: calc(100% + 10px);
        right: 0;
        width: 276px;
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-radius: 14px;
        padding: 12px 14px;
        box-shadow: 0 16px 38px rgba(15, 23, 42, 0.18), 0 0 20px rgba(14, 165, 233, 0.14);
        z-index: 60;
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transform: translateY(-6px) scale(0.97);
        transform-origin: top right;
        transition: opacity 0.18s ease, transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.18s ease;
      }
      .agy-settings-popover.is-open {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        transform: translateY(0) scale(1);
      }
      .agy-settings-popover::before {
        content: "";
        position: absolute;
        top: -6px;
        right: 11px;
        width: 10px;
        height: 10px;
        background: #ffffff;
        border-left: 1px solid #cbd5e1;
        border-top: 1px solid #cbd5e1;
        transform: rotate(45deg);
      }
      .agy-settings-pop-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 8px;
        margin-bottom: 10px;
        border-bottom: 1px solid #f1f5f9;
      }
      .agy-settings-pop-title {
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.4px;
        text-transform: uppercase;
        color: #64748b;
      }
      .agy-settings-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .agy-settings-row-info {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .agy-settings-label {
        font-size: 13px;
        font-weight: 600;
        color: #0f172a;
        line-height: 1.25;
      }
      .agy-settings-hint {
        font-size: 11px;
        color: #64748b;
        line-height: 1.3;
      }
      .agy-lang-segmented {
        display: inline-flex;
        align-items: center;
        padding: 2px;
        background: #f1f5f9;
        border: 1px solid #e2e8f0;
        border-radius: 9px;
        gap: 2px;
        flex-shrink: 0;
      }
      .agy-lang-opt {
        border: none;
        background: transparent;
        color: #64748b;
        font-size: 12px;
        font-weight: 700;
        padding: 5px 10px;
        border-radius: 7px;
        cursor: pointer;
        line-height: 1;
        white-space: nowrap;
        transition: background-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
        outline: none;
      }
      .agy-lang-opt:hover:not(.is-active) {
        color: #0f172a;
        background: rgba(255, 255, 255, 0.75);
      }
      .agy-lang-opt.is-active {
        background: linear-gradient(135deg, #0ea5e9, #0284c7);
        color: #ffffff;
        box-shadow: 0 2px 6px rgba(2, 132, 199, 0.32);
      }
      .agy-p-close {
        background: transparent;
        border: none;
        color: #64748b;
        font-size: 22px;
        cursor: pointer;
        padding: 4px 10px;
        border-radius: 8px;
        transition: all 0.15s;
      }
      .agy-p-close:hover {
        background: #fee2e2;
        color: #ef4444;
      }

      /* 周期表网格滚动区（大屏宽景 HUD 视图） */
      .agy-p-body {
        padding: 14px 22px;
        /* flex 子项必须允许收缩（min-height:0），否则内容超高时会被
           对话框 overflow:hidden 裁切且无法内部滚动 */
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
        background: #fafafa;
      }
      .agy-periodic-grid {
        display: grid;
        grid-template-columns: repeat(18, minmax(0, 1fr));
        gap: 5px;
        width: 100%;
      }

      /* 单个元素格子（再放大 20%，触控舒适度与观感极佳） */
      .agy-elem-cell {
        aspect-ratio: 1 / 1.05;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 7px;
        padding: 3.5px 4px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        position: relative;
        transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
        user-select: none;
        box-shadow: 0 1px 2px rgba(0,0,0,0.02);
      }
      .agy-elem-cell:not(.empty):hover {
        transform: translateY(-3px) scale(1.05);
        box-shadow: 0 8px 18px rgba(15, 23, 42, 0.08);
        z-index: 5;
      }
      .agy-elem-cell:not(.empty):active {
        transform: scale(0.95);
        transition-duration: 0.08s;
      }
      .agy-elem-cell.empty {
        background: transparent;
        border: none;
        box-shadow: none;
        pointer-events: none;
      }
      .agy-elem-cell .z-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        line-height: 1;
      }
      .agy-elem-cell .z-num {
        font-size: 9.5px;
        color: #94a3b8;
        font-family: monospace;
        line-height: 1;
        display: flex;
        align-items: center;
        gap: 2px;
      }
      .agy-elem-cell.is-radioactive {
        border-color: #fef08a;
      }
      .agy-elem-cell.is-radioactive:hover {
        border-color: #f59e0b;
        box-shadow: 0 8px 18px rgba(245, 158, 11, 0.16);
      }
      .agy-elem-cell .radioactive-icon {
        font-size: 11px;
        color: #d97706;
        line-height: 1;
        font-weight: 800;
        text-shadow: 0 0 4px rgba(245, 158, 11, 0.45);
        display: inline-block;
      }
      .agy-elem-cell[data-cat="lanthanide"] {
        border-color: #f3e8ff;
        background: #faf5ff;
      }
      .agy-elem-cell[data-cat="lanthanide"]:hover {
        border-color: #c084fc;
      }
      .agy-elem-cell[data-cat="actinide"] {
        border-color: #fef3c7;
        background: #fffbeb;
      }
      .agy-elem-cell[data-cat="actinide"]:hover {
        border-color: #f59e0b;
      }

      /* 周期表主表占位格 */
      .agy-elem-cell.is-series-placeholder {
        cursor: pointer;
        background: #f8fafc;
        border: 1.5px dashed #94a3b8;
        transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .agy-elem-cell.is-series-placeholder:hover {
        transform: translateY(-3px) scale(1.06);
        box-shadow: 0 8px 18px rgba(15, 23, 42, 0.08);
        z-index: 5;
      }
      .agy-elem-cell.is-series-placeholder.series-lanthanide {
        border-color: #a855f7;
        background: #faf5ff;
      }
      .agy-elem-cell.is-series-placeholder.series-lanthanide .symbol {
        color: #7e22ce;
      }
      .agy-elem-cell.is-series-placeholder.series-actinide {
        border-color: #f59e0b;
        background: #fffbeb;
      }
      .agy-elem-cell.is-series-placeholder.series-actinide .symbol {
        color: #b45309;
      }
      .agy-elem-cell.is-series-placeholder .series-z {
        font-size: 8.5px;
        font-weight: 700;
      }
      .agy-elem-cell.is-series-placeholder .series-sym {
        font-size: 16px;
        font-weight: 800;
      }
      .agy-elem-cell.is-series-placeholder .series-zh {
        font-size: 11px;
        font-weight: 600;
      }

      /* 镧系与锕系专属展区 (f 区元素) */
      .agy-fblock-container {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-top: 2px;
        padding-top: 8px;
        border-top: 1px dashed #cbd5e1;
      }
      .agy-fblock-grid {
        display: grid;
        grid-template-columns: repeat(18, minmax(0, 1fr));
        gap: 5px;
        width: 100%;
      }
      .agy-fblock-label {
        grid-column: span 3;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 4px 10px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 7px;
        box-sizing: border-box;
        user-select: none;
        transition: all 0.25s ease;
      }
      .agy-fblock-label.lanthanide-label {
        border-left: 4px solid #a855f7;
        background: linear-gradient(90deg, #faf5ff 0%, #ffffff 100%);
      }
      .agy-fblock-label.actinide-label {
        border-left: 4px solid #f59e0b;
        background: linear-gradient(90deg, #fffbeb 0%, #ffffff 100%);
      }
      .agy-fblock-label .fblock-title-box {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .agy-fblock-label .fblock-title {
        font-size: 13px;
        font-weight: 700;
        color: #334155;
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .agy-fblock-label.lanthanide-label .fblock-title {
        color: #7e22ce;
      }
      .agy-fblock-label.actinide-label .fblock-title {
        color: #b45309;
      }
      .agy-fblock-label .radioactive-tag {
        font-size: 11.5px;
        color: #f59e0b;
        text-shadow: 0 0 4px rgba(245, 158, 11, 0.5);
      }
      .agy-fblock-label .fblock-sub {
        font-size: 9.5px;
        color: #64748b;
        font-family: monospace;
      }
      .agy-fblock-label .fblock-count {
        font-size: 10px;
        color: #94a3b8;
        background: rgba(148, 163, 184, 0.12);
        padding: 2px 5px;
        border-radius: 4px;
        font-weight: 600;
      }
      @keyframes pulse-highlight-anim {
        0% { transform: scale(1); box-shadow: 0 0 0 rgba(245, 158, 11, 0); }
        50% { transform: scale(1.02); box-shadow: 0 0 16px rgba(245, 158, 11, 0.5); border-color: #f59e0b; }
        100% { transform: scale(1); box-shadow: 0 0 0 rgba(245, 158, 11, 0); }
      }
      .pulse-highlight {
        animation: pulse-highlight-anim 0.9s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .agy-elem-cell .symbol {
        font-size: 20.5px;
        font-weight: 800;
        text-align: center;
        color: #334155;
        line-height: 1.1;
      }
      .agy-elem-cell .zh-name {
        font-size: 13px;
        font-weight: 500;
        text-align: center;
        color: #64748b;
        line-height: 1.1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
      }
      #agy-periodic-modal-overlay[data-lang="en"] .agy-elem-cell .zh-name {
        font-size: clamp(7.5px, 0.62vw, 9.5px);
        font-weight: 600;
        letter-spacing: -0.25px;
        padding: 0 1px;
      }
      #agy-periodic-modal-overlay[data-lang="en"] .agy-elem-cell.is-series-placeholder .series-zh {
        font-size: clamp(7.5px, 0.6vw, 9px);
        letter-spacing: -0.25px;
      }

      /* 亮色核心效果：开放的 Gemini 4 元素模型【强烈发光亮起并标记可选】 */
      .agy-elem-cell.is-available {
        cursor: pointer;
        background: #ecfeff !important;
        border: 1.5px solid #06b6d4 !important;
        box-shadow: 0 0 10px rgba(6, 182, 212, 0.55), inset 0 0 6px rgba(16, 185, 129, 0.25) !important;
        animation: light-glow-breathe 2.2s infinite alternate ease-in-out;
      }
      .agy-elem-cell.is-available .symbol {
        color: #0891b2 !important;
        text-shadow: 0 0 4px rgba(6, 182, 212, 0.4);
      }
      .agy-elem-cell.is-available:hover {
        transform: translateY(-4px) scale(1.1);
        border-color: #0284c7 !important;
        box-shadow: 0 0 20px rgba(2, 132, 199, 0.85) !important;
        z-index: 10;
      }
      .agy-elem-cell.is-available:active {
        transform: scale(0.98);
        box-shadow: 0 0 12px rgba(2, 132, 199, 0.7) !important;
      }
      .agy-elem-cell.is-available::after {
        content: "Open";
        position: absolute;
        top: 2px;
        right: 2px;
        font-size: 7.5px;
        padding: 1px 3.5px;
        background: #10b981;
        color: #ffffff;
        border-radius: 3px;
        font-weight: 700;
        letter-spacing: -0.1px;
      }
      #agy-periodic-modal-overlay[data-lang="zh"] .agy-elem-cell.is-available::after {
        content: "可选";
        font-size: 8.5px;
        letter-spacing: 0;
      }
      @keyframes light-glow-breathe {
        from { box-shadow: 0 0 5px rgba(6, 182, 212, 0.4); }
        to { box-shadow: 0 0 12px rgba(6, 182, 212, 0.85); }
      }

      /* 当前选定的模型 */
      .agy-elem-cell.is-current {
        border: 2px solid #eab308 !important;
        background: #fefce8 !important;
        box-shadow: 0 0 12px rgba(234, 179, 8, 0.6) !important;
      }
      .agy-elem-cell.is-current::after {
        content: "Active";
        position: absolute;
        top: 2px;
        right: 2px;
        font-size: 7.5px;
        padding: 1px 3.5px;
        border-radius: 3px;
        font-weight: 700;
        background: #eab308;
        color: #0f172a;
        letter-spacing: -0.1px;
      }
      #agy-periodic-modal-overlay[data-lang="zh"] .agy-elem-cell.is-current::after {
        content: "当前";
        font-size: 8.5px;
        letter-spacing: 0;
      }

      /* 接口中已发布但当前账号无权限的模型 (Neon 氖, Carbon 碳, Argon 氩, Hydrogen 氢) */
      .agy-elem-cell.is-unauthorized {
        border: 1px solid #fed7aa !important;
        background: #fffbeb !important;
        cursor: pointer;
      }
      .agy-elem-cell.is-unauthorized:hover {
        border-color: #f97316 !important;
        box-shadow: 0 0 8px rgba(249, 115, 22, 0.35);
        transform: translateY(-1px);
      }
      .agy-elem-cell.is-unauthorized .symbol {
        color: #ea580c;
      }
      .agy-elem-cell.is-unauthorized::after {
        content: "🔒Lock";
        position: absolute;
        top: 2px;
        right: 2px;
        font-size: 7px;
        padding: 1px 3px;
        background: #f97316;
        color: #ffffff;
        border-radius: 3px;
        font-weight: 600;
        letter-spacing: -0.15px;
      }
      #agy-periodic-modal-overlay[data-lang="zh"] .agy-elem-cell.is-unauthorized::after {
        content: "🔒无权限";
        font-size: 8px;
        padding: 1px 3.5px;
        letter-spacing: 0;
      }

      /* 周期表中其他未发布的元素 */
      .agy-elem-cell.is-unreleased {
        background: #ffffff;
        border: 1px solid #f1f5f9;
        cursor: pointer;
      }
      .agy-elem-cell.is-unreleased:hover {
        border-color: #cbd5e1;
        background: #f8fafc;
      }
      .agy-elem-cell.is-unreleased::after {
        content: "N/A";
        position: absolute;
        top: 2px;
        right: 2px;
        font-size: 7px;
        color: #94a3b8;
        padding: 1px 3px;
        border-radius: 2px;
        background: #f1f5f9;
        font-weight: 600;
      }
      #agy-periodic-modal-overlay[data-lang="zh"] .agy-elem-cell.is-unreleased::after {
        content: "未发布";
        font-size: 7.5px;
        font-weight: 500;
      }

      /* 最下方“其他模型”独立专属区（支持默认折叠与点击展开） */
      .agy-other-models-section {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        padding: 12px 18px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
        transition: all 0.2s ease;
      }
      .agy-other-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        cursor: pointer;
        user-select: none;
        padding: 2px 0;
      }
      .agy-other-title {
        font-size: 15px;
        font-weight: 700;
        color: #334155;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .agy-other-chevron {
        transition: transform 0.2s ease;
        transform: rotate(-90deg);
        color: #64748b;
      }
      .agy-other-models-section.is-expanded .agy-other-chevron {
        transform: rotate(0deg);
        color: #0284c7;
      }
      .agy-other-toggle-hint {
        font-size: 12.5px;
        color: #0284c7;
        font-weight: 600;
        padding: 3px 12px;
        border-radius: 6px;
        background: #f0f9ff;
        border: 1px solid #bae6fd;
        transition: all 0.15s ease;
      }
      .agy-other-header:hover .agy-other-toggle-hint {
        background: #e0f2fe;
      }
      .agy-other-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 10px;
        margin-top: 12px;
        max-height: 600px;
        opacity: 1;
        transform: translateY(0);
        overflow-y: auto;
        transition: max-height 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.28s ease, transform 0.28s ease, margin-top 0.3s ease;
      }
      .agy-other-grid.collapsed {
        max-height: 0 !important;
        opacity: 0 !important;
        transform: translateY(-10px);
        margin-top: 0 !important;
        pointer-events: none;
      }
      .agy-other-card {
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        border-radius: 10px;
        padding: 10px 14px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        cursor: pointer;
        transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .agy-other-card:hover {
        border-color: #0284c7;
        background: #f0f9ff;
        transform: translateY(-2px) scale(1.02);
      }
      .agy-other-card:active {
        transform: scale(0.97);
      }
      .agy-other-card.is-available {
        border-color: #06b6d4;
        background: #ecfeff;
        box-shadow: 0 0 8px rgba(6, 182, 212, 0.3);
      }
      .agy-other-card.is-current {
        border: 2px solid #eab308;
        background: #fefce8;
        box-shadow: 0 0 10px rgba(234, 179, 8, 0.4);
      }
      .agy-other-name {
        font-size: 14px;
        font-weight: 600;
        color: #0f172a;
        max-width: 200px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .agy-other-tag {
        font-size: 11px;
        padding: 2px 7px;
        border-radius: 4px;
        font-weight: 700;
      }
      .agy-other-tag.tag-avail {
        background: #10b981;
        color: #ffffff;
      }
      .agy-other-tag.tag-current {
        background: #eab308;
        color: #0f172a;
      }
      .agy-other-tag.tag-locked {
        background: #f1f5f9;
        color: #64748b;
      }
      .agy-other-empty {
        grid-column: 1 / -1;
        text-align: center;
        padding: 14px 12px;
        font-size: 13px;
        color: #94a3b8;
        background: #f8fafc;
        border: 1px dashed #e2e8f0;
        border-radius: 10px;
      }

      /* 方案一升级版：参考图片2风格的胶囊滑轨能级选择器 */
      .agy-effort-popover {
        position: fixed;
        z-index: 1000005;
        background: #ffffff;
        border: 1.5px solid #0284c7;
        border-radius: 18px;
        padding: 14px 18px 14px 18px;
        box-shadow: 0 18px 45px rgba(15, 23, 42, 0.22), 0 0 25px rgba(14, 165, 233, 0.22);
        display: flex;
        flex-direction: column;
        gap: 12px;
        width: 320px;
        transform: translate(-50%, -100%);
        opacity: 1 !important;
        animation: agy-pop-in 0.24s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        pointer-events: auto;
      }
      .agy-effort-popover.is-below {
        transform: translate(-50%, 0);
      }
      .agy-effort-popover::after {
        content: "";
        position: absolute;
        bottom: -7px;
        left: 50%;
        transform: translateX(-50%) rotate(45deg);
        width: 12px;
        height: 12px;
        background: #ffffff;
        border-right: 1.5px solid #0284c7;
        border-bottom: 1.5px solid #0284c7;
      }
      .agy-effort-popover.is-below::after {
        top: -7px;
        bottom: auto;
        border-right: none;
        border-bottom: none;
        border-left: 1.5px solid #0284c7;
        border-top: 1.5px solid #0284c7;
      }

      /* 气泡入场动画（此前仅引用未定义，动画静默失效；此处补全定义） */
      @keyframes agy-pop-in {
        from { opacity: 0; transform: translate(-50%, -92%) scale(0.94); }
        to { opacity: 1; transform: translate(-50%, -100%) scale(1); }
      }
      .agy-effort-popover.is-below {
        animation-name: agy-pop-in-below;
      }
      @keyframes agy-pop-in-below {
        from { opacity: 0; transform: translate(-50%, 8%) scale(0.94); }
        to { opacity: 1; transform: translate(-50%, 0) scale(1); }
      }

      /* 顶部信息行：大体参考图片2（左闪电、居中当前档位与模型名、右关闭） */
      .agy-popover-top-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        position: relative;
      }
      .agy-popover-icon-col {
        width: 28px;
        display: flex;
        align-items: center;
        justify-content: flex-start;
      }
      .agy-popover-bolt {
        color: #2563eb;
        transition: color 0.2s ease;
      }
      .agy-popover-center-col {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
      }
      .agy-popover-tier-title {
        font-size: 22px;
        font-weight: 700;
        color: #2563eb;
        line-height: 1.1;
        transition: color 0.2s ease;
        letter-spacing: -0.2px;
      }
      .agy-popover-model-sub {
        font-size: 13px;
        font-weight: 500;
        color: #64748b;
        display: flex;
        align-items: center;
        gap: 3px;
        line-height: 1;
      }
      .agy-popover-close {
        width: 28px;
        background: none;
        border: none;
        font-size: 15px;
        cursor: pointer;
        color: #94a3b8;
        padding: 4px;
        border-radius: 6px;
        line-height: 1;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        transition: all 0.15s;
      }
      .agy-popover-close:hover {
        color: #ef4444;
        background: #fee2e2;
      }

      /* 图片2 风格：一体化宽胶囊滑轨 (Pill Slider Bar) */
      .agy-pill-slider-container {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 2px;
      }
      .agy-pill-track {
        position: relative;
        width: 100%;
        height: 28px;
        background: #e5e7eb;
        border-radius: 9999px;
        cursor: pointer;
        user-select: none;
        box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.08);
      }
      .agy-pill-fill {
        position: absolute;
        top: 0;
        left: 0;
        height: 100%;
        border-radius: 9999px;
        background: #2563eb;
        transition: width 0.26s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.2s ease;
        pointer-events: none;
      }
      /* 内嵌圆点 */
      .agy-pill-dot {
        position: absolute;
        top: 50%;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #9ca3af;
        transform: translate(-50%, -50%);
        transition: all 0.2s ease;
        z-index: 2;
        opacity: 0.8;
      }
      .agy-pill-dot.dot-0 { left: 14px; }
      .agy-pill-dot.dot-1 { left: 50%; }
      .agy-pill-dot.dot-2 { left: calc(100% - 14px); }
      .agy-pill-dot.is-active-fill {
        background: #ffffff;
        opacity: 0.95;
        box-shadow: 0 0 3px rgba(255, 255, 255, 0.8);
      }
      /* 悬浮圆球 Thumb (图片2纯白浮雕圆钮) */
      .agy-pill-thumb {
        position: absolute;
        top: 50%;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: #ffffff;
        transform: translate(-50%, -50%);
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.04);
        cursor: grab;
        z-index: 5;
        transition: left 0.26s cubic-bezier(0.34, 1.56, 0.64, 1), transform 0.15s ease, box-shadow 0.2s ease;
        outline: none;
        touch-action: none;
      }
      .agy-pill-thumb:hover {
        transform: translate(-50%, -50%) scale(1.08);
        box-shadow: 0 4px 12px rgba(15, 23, 42, 0.32), 0 0 0 2px rgba(37, 99, 235, 0.2);
      }
      .agy-pill-thumb:active,
      .agy-pill-thumb.is-dragging {
        cursor: grabbing;
        transform: translate(-50%, -50%) scale(1.12);
        box-shadow: 0 5px 14px rgba(15, 23, 42, 0.38), 0 0 0 3px rgba(37, 99, 235, 0.3);
      }
      /* 底部刻度文字行 */
      .agy-pill-ticks {
        position: relative;
        height: 18px;
        width: 100%;
      }
      .pill-tick-label {
        position: absolute;
        top: 0;
        transform: translateX(-50%);
        font-size: 11.5px;
        font-weight: 600;
        color: #94a3b8;
        cursor: pointer;
        transition: all 0.15s ease;
        user-select: none;
        white-space: nowrap;
      }
      .pill-tick-label:hover {
        color: #2563eb;
      }
      .pill-tick-label.is-active {
        color: #2563eb;
        font-weight: 700;
      }

      /* Toast 提示条 (浮动于模态框最底部居中) */
      #agy-model-toast {
        position: fixed;
        bottom: 36px;
        left: 50%;
        transform: translateX(-50%) translateY(20px);
        background: #0f172a;
        border: 1px solid #38bdf8;
        padding: 9px 18px;
        border-radius: 10px;
        color: #ffffff;
        font-size: 13px;
        font-weight: 500;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
        opacity: 0;
        pointer-events: none;
        transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        z-index: 1000000;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      #agy-model-toast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
      #agy-model-toast.agy-toast-success { border-color: #10b981; color: #6ee7b7; }
      #agy-model-toast.agy-toast-warning { border-color: #f59e0b; color: #fef08a; background: #1c1917; }
      #agy-model-toast.agy-toast-error { border-color: #ef4444; color: #fca5a5; }
      #agy-model-toast.agy-toast-info { border-color: #0ea5e9; color: #e0f2fe; }
    `;
    document.head.appendChild(style);
  }

  // 动态解析输入框底栏与触发器挂载容器（多层兜底，完美适配冷启动）
  function getComposerContainer() {
    const nativeTrigger = document.querySelector('button[data-testid="model-selector-trigger"]');
    if (nativeTrigger) {
      // 逐级回退，最终兜底到 document.body，确保触发按钮始终能挂载到 DOM
      const mountParent = nativeTrigger.parentElement?.parentElement ||
                          nativeTrigger.parentElement ||
                          document.body;
      const rootFooter = nativeTrigger.closest('[data-agent-composer-root]') || 
                         nativeTrigger.closest('footer') || 
                         nativeTrigger.closest('div[class*="input-footer"]') ||
                         mountParent;
      if (rootFooter && !rootFooter.classList.contains('agy-composer-footer')) {
        rootFooter.classList.add('agy-composer-footer');
      }
      return { nativeTrigger, mountParent, rootFooter };
    }
    const rootFooter = document.querySelector('.agy-composer-footer') ||
                       document.querySelector('[data-agent-composer-root]') || 
                       document.querySelector('footer') || 
                       document.querySelector('div[class*="input-footer"]') ||
                       document.body;
    return { nativeTrigger: null, mountParent: rootFooter, rootFooter };
  }

  // 更新触发按钮（以当前模型命名）
  function updateTriggerButton() {
    const { nativeTrigger, mountParent } = getComposerContainer();
    if (!nativeTrigger && !mountParent) return;

    let btn = document.getElementById('agy-custom-model-trigger');

    if (!btn || (mountParent && !mountParent.contains(btn))) {
      if (btn) btn.remove();
      btn = document.createElement('button');
      btn.id = 'agy-custom-model-trigger';
      btn.type = 'button';
      btn.className = 'agy-unified-model-btn';

      if (mountParent) {
        mountParent.appendChild(btn);
      }
    }

    // 始终确保绑定最新 openModal 处理函数与事件拦截
    btn.onclick = openModal;
    btn.onpointerdown = (e) => { e.stopPropagation(); };
    btn.onmousedown = (e) => { e.stopPropagation(); };

    const displayName = currentModelName || t('defaultModel');
    let badge = '✦';
    const l = displayName.toLowerCase();
    for (const elem of ALL_ELEMENTS) {
      if (l.includes(elem.en.toLowerCase()) || displayName.includes(elem.zh)) {
        badge = elem.s;
        break;
      }
    }

    btn.innerHTML = `
      <span class="elem-badge"></span>
      <span class="model-label-text"></span>
      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 -960 960 960" fill="currentColor" style="opacity:0.6;">
        <path d="M480-357.85L253.85-584L296-626.15l184,184l184-184L706.15-584L480-357.85Z"></path>
      </svg>
    `;
    // 模型名来自宿主应用，使用 textContent 避免 HTML 注入
    btn.querySelector('.elem-badge').textContent = badge;
    btn.querySelector('.model-label-text').textContent = displayName;
    btn.title = t('triggerTooltip', displayName);
  }

  // 模态周期表窗口
  function createModal() {
    const oldModal = document.getElementById('agy-periodic-modal-overlay');
    if (oldModal) oldModal.remove();

    const overlay = document.createElement('div');
    overlay.id = 'agy-periodic-modal-overlay';
    overlay.setAttribute('data-lang', currentLang);
    overlay.innerHTML = `
      <div class="agy-periodic-dialog" role="dialog" aria-modal="true">
        <!-- 顶栏 -->
        <div class="agy-p-header">
          <div class="agy-p-header-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" stroke-width="2">
              <circle cx="12" cy="12" r="3"/>
              <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(30 12 12)"/>
              <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-30 12 12)"/>
            </svg>
            <h3 id="agy-p-title"></h3>
            <span id="agy-p-subtitle"></span>
          </div>
          <div class="agy-p-header-actions">
            <div class="agy-p-legend" id="agy-p-legend" aria-hidden="true">
              <span class="agy-legend-item"><i class="agy-legend-dot dot-current"></i><span data-i18n="legendCurrent"></span></span>
              <span class="agy-legend-item"><i class="agy-legend-dot dot-avail"></i><span data-i18n="legendAvailable"></span></span>
              <span class="agy-legend-item"><i class="agy-legend-dot dot-locked"></i><span data-i18n="legendUnauthorized"></span></span>
              <span class="agy-legend-item"><span class="agy-legend-rad">☢</span><span data-i18n="legendRadioactive"></span></span>
            </div>
            <div class="agy-settings-wrap" id="agy-settings-wrap">
              <button class="agy-p-settings-btn" id="agy-p-settings-btn" type="button" aria-haspopup="true" aria-expanded="false">
                <svg class="agy-gear-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="3"></circle>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                </svg>
              </button>
              <div class="agy-settings-popover" id="agy-settings-popover" role="dialog" aria-hidden="true">
                <div class="agy-settings-pop-head">
                  <span class="agy-settings-pop-title" id="agy-settings-pop-title"></span>
                </div>
                <div class="agy-settings-row">
                  <div class="agy-settings-row-info">
                    <span class="agy-settings-label" id="agy-settings-lang-label"></span>
                    <span class="agy-settings-hint" id="agy-settings-lang-hint"></span>
                  </div>
                  <div class="agy-lang-segmented" id="agy-lang-segmented" role="radiogroup">
                    <button type="button" class="agy-lang-opt" data-lang-opt="en" role="radio" aria-checked="true">EN</button>
                    <button type="button" class="agy-lang-opt" data-lang-opt="zh" role="radio" aria-checked="false">中文</button>
                  </div>
                </div>
              </div>
            </div>
            <button class="agy-p-close" id="agy-p-close" type="button">✕</button>
          </div>
        </div>

        <!-- 周期表网格主体 -->
        <div class="agy-p-body" id="agy-p-body">
          <div class="agy-periodic-grid" id="agy-p-grid"></div>

          <!-- 镧系与锕系放射性元素专属展区 (f 区元素) -->
          <div class="agy-fblock-container" id="agy-fblock-container">
            <div class="agy-fblock-grid" id="agy-fblock-grid"></div>
          </div>

          <!-- 最下方：其他模型区域（默认折叠） -->
          <div class="agy-other-models-section" id="agy-other-section">
            <div class="agy-other-header" id="agy-other-toggle-btn" role="button" tabindex="0">
              <div class="agy-other-title">
                <svg class="agy-other-chevron" id="agy-other-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
                <span id="agy-other-title-text"></span>
              </div>
              <div class="agy-other-toggle-hint" id="agy-other-hint"></div>
            </div>
            <div class="agy-other-grid collapsed" id="agy-other-grid"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    otherExpanded = false;
    window.__setOtherModelsExpanded = function (exp) {
      otherExpanded = !!exp;
      const otherGrid = document.getElementById('agy-other-grid');
      const otherSection = document.getElementById('agy-other-section');
      if (!otherGrid || !otherSection) return;

      if (otherExpanded) {
        otherGrid.classList.remove('collapsed');
        otherSection.classList.add('is-expanded');
      } else {
        otherGrid.classList.add('collapsed');
        otherSection.classList.remove('is-expanded');
      }
      updateOtherModelsHintUI();
    };

    const toggleBtn = document.getElementById('agy-other-toggle-btn');
    if (toggleBtn) {
      toggleBtn.onclick = (e) => {
        e.stopPropagation();
        hideSettingsPopover();
        window.__setOtherModelsExpanded(!otherExpanded);
      };
      toggleBtn.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          hideSettingsPopover();
          window.__setOtherModelsExpanded(!otherExpanded);
        }
      };
    }

    const settingsBtn = document.getElementById('agy-p-settings-btn');
    if (settingsBtn) {
      settingsBtn.onclick = (e) => {
        e.stopPropagation();
        toggleSettingsPopover();
      };
    }
    const settingsPop = document.getElementById('agy-settings-popover');
    if (settingsPop) {
      settingsPop.onclick = (e) => {
        e.stopPropagation();
      };
      settingsPop.querySelectorAll('.agy-lang-opt').forEach((optBtn) => {
        optBtn.onclick = (e) => {
          e.stopPropagation();
          const chosen = optBtn.getAttribute('data-lang-opt');
          if (chosen) setLang(chosen);
        };
      });
    }

    document.getElementById('agy-p-close').onclick = closeModal;
    overlay.onclick = (e) => {
      hideEffortPopover();
      hideSettingsPopover();
      if (e.target === overlay) closeModal();
    };
    const onEscKeyDown = (e) => {
      // 合成 Escape（用于关闭原生菜单）不应触发模态框关闭逻辑
      if (suppressEscClose) {
        suppressEscClose = false;
        return;
      }
      if (e.key === 'Escape') {
        if (isSettingsPopoverOpen()) {
          hideSettingsPopover();
          return;
        }
        const effortPop = document.getElementById('agy-effort-popover');
        if (effortPop && effortPop.style.display !== 'none') {
          hideEffortPopover();
          return;
        }
        if (overlay.classList.contains('active')) closeModal();
      }
    };
    // 移除上一次注入注册的监听器，避免重复注入时监听器累积泄漏
    if (escKeyHandler) {
      try { document.removeEventListener('keydown', escKeyHandler); } catch (_) {}
    }
    document.addEventListener('keydown', onEscKeyDown);
    escKeyHandler = onEscKeyDown;

    // 气泡为 fixed 定位，模态框滚动时锚点会移走，自动隐藏避免悬空错位
    const pBody = document.getElementById('agy-p-body');
    if (pBody) {
      pBody.addEventListener('scroll', () => hideEffortPopover(), { passive: true });
    }

    applyModalI18n();
  }

  // 渲染周期表格子与下方其他模型（完全纯净 DOM 渲染，绝不触发任何外部 API）
  function renderAll() {
    const grid = document.getElementById('agy-p-grid');
    const otherGrid = document.getElementById('agy-other-grid');
    if (!grid || !otherGrid) return;

    grid.innerHTML = '';
    otherGrid.innerHTML = '';

    const map = Array.from({ length: 7 }, () => Array(18).fill(null));
    PERIODIC_TABLE.forEach(el => {
      if (el.p >= 1 && el.p <= 7 && el.g >= 1 && el.g <= 18) {
        map[el.p - 1][el.g - 1] = el;
      }
    });

    const normCurrent = currentModelName.toLowerCase();

    // 元素格子构建辅助函数（统一处理主表与镧锕系格子）
    function createElemCell(elem) {
      const cell = document.createElement('div');
      if (!elem) {
        cell.className = 'agy-elem-cell empty';
        return cell;
      }

      cell.className = 'agy-elem-cell';
      if (elem.cat) cell.setAttribute('data-cat', elem.cat);

      if (elem.isSeriesPlaceholder) {
        cell.classList.add('is-series-placeholder', `series-${elem.seriesType}`);
        const isActinide = elem.seriesType === 'actinide';
        cell.title = isActinide ? t('seriesActinideTooltip') : t('seriesLanthanideTooltip');

        cell.onclick = (e) => {
          e.stopPropagation();
          hideSettingsPopover();
          const fblock = document.getElementById('agy-fblock-container');
          if (fblock) {
            fblock.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            const targetClass = isActinide ? '.actinide-label' : '.lanthanide-label';
            const labelEl = fblock.querySelector(targetClass);
            if (labelEl) {
              labelEl.classList.remove('pulse-highlight');
              void labelEl.offsetWidth;
              labelEl.classList.add('pulse-highlight');
            }
          }
        };

        cell.innerHTML = `
          <div class="z-row">
            <span class="z-num series-z">${elem.z}${elem.radioactive ? ` <span class="radioactive-icon" title="${t('radioactiveSeriesTitle')}">☢</span>` : ''}</span>
          </div>
          <div class="symbol series-sym">${elem.s}</div>
          <div class="zh-name series-zh">${getElementDisplayName(elem)}</div>
        `;
        return cell;
      }

      const matchedModel = matchedElementsMap.get(elem.z);
      const catLabel = getCategoryLabel(elem.cat);

      if (matchedModel) {
        const isCurrent = normCurrent.includes(matchedModel.elemEn.toLowerCase()) ||
                          normCurrent.includes(matchedModel.elemZh) ||
                          (matchedModel.label && normCurrent.includes(matchedModel.label.toLowerCase()));
        const isAvailable = matchedModel.available;

        if (isCurrent) {
          cell.classList.add('is-current');
          cell.title = t('cellCurrentTooltip', matchedModel.label, elem, catLabel);
        } else if (isAvailable) {
          cell.classList.add('is-available');
          cell.title = t('cellAvailableTooltip', matchedModel.label, elem, catLabel);
        } else {
          cell.classList.add('is-unauthorized');
          cell.title = t('cellUnauthorizedTooltip', matchedModel.label, elem, catLabel);
        }

        if (!isAvailable) {
          cell.onclick = (e) => {
            e.stopPropagation();
            hideSettingsPopover();
            showToast(t('toastModelUnauthorized', matchedModel.label), 'warning');
          };
        } else if (matchedModel.hasEffort) {
          cell.onclick = (e) => {
            e.stopPropagation();
            showEffortPopover(cell, matchedModel.label);
          };
        } else {
          cell.onclick = (e) => {
            e.stopPropagation();
            hideSettingsPopover();
            window.__selectRealModel(matchedModel.label);
          };
        }
      } else {
        cell.classList.add('is-unreleased');
        cell.title = t('cellUnreleasedTooltip', elem, catLabel);
        cell.onclick = (e) => {
          e.stopPropagation();
          hideSettingsPopover();
          showToast(t('toastUnreleased', elem), 'info');
        };
      }

      if (elem.radioactive) cell.classList.add('is-radioactive');
      cell.innerHTML = `
        <div class="z-row">
          <span class="z-num">${elem.z}${elem.radioactive ? ` <span class="radioactive-icon" title="${t('radioactiveNuclideTitle')}">☢</span>` : ''}</span>
        </div>
        <div class="symbol">${elem.s}</div>
        <div class="zh-name">${getElementDisplayName(elem)}</div>
      `;
      return cell;
    }

    // 渲染主周期表 7 周期 x 18 族
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 18; c++) {
        const elem = map[r][c];
        grid.appendChild(createElemCell(elem));
      }
    }

    // 渲染镧系与锕系放射性元素族专属区 (f 区，每行 3 列跨度标题 + 15 元素 = 18 列完美对齐)
    const fblockGrid = document.getElementById('agy-fblock-grid');
    if (fblockGrid) {
      fblockGrid.innerHTML = '';

      // 第 1 行：镧系元素 (57 La ~ 71 Lu)
      const lanLabel = document.createElement('div');
      lanLabel.className = 'agy-fblock-label lanthanide-label';
      lanLabel.innerHTML = `
        <div class="fblock-title-box">
          <span class="fblock-title">${t('fblockLanTitle')}</span>
          <span class="fblock-sub">${t('fblockLanSub')}</span>
        </div>
        <span class="fblock-count">${t('fblockCount')}</span>
      `;
      fblockGrid.appendChild(lanLabel);
      LANTHANIDES.forEach(elem => {
        fblockGrid.appendChild(createElemCell(elem));
      });

      // 第 2 行：锕系元素 (89 Ac ~ 103 Lr，全放射性核素)
      const actLabel = document.createElement('div');
      actLabel.className = 'agy-fblock-label actinide-label';
      actLabel.innerHTML = `
        <div class="fblock-title-box">
          <span class="fblock-title">${t('fblockActTitle')} <span class="radioactive-tag">☢</span></span>
          <span class="fblock-sub">${t('fblockActSub')}</span>
        </div>
        <span class="fblock-count">${t('fblockCount')}</span>
      `;
      fblockGrid.appendChild(actLabel);
      ACTINIDES.forEach(elem => {
        fblockGrid.appendChild(createElemCell(elem));
      });
    }

    // 渲染最下方“其他模型”
    if (otherModelsList.length === 0) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'agy-other-empty';
      emptyEl.textContent = t('otherModelsEmpty');
      otherGrid.appendChild(emptyEl);
    } else {
      otherModelsList.forEach(m => {
        const card = document.createElement('div');
        const isCurrent = (m.label && normCurrent.includes(m.label.toLowerCase())) ||
          (m.label && m.label.toLowerCase().includes('flash') && normCurrent.includes('flash')) ||
          (m.label && m.label.toLowerCase().includes('sonnet') && normCurrent.includes('sonnet')) ||
          (m.label && m.label.toLowerCase().includes('opus') && normCurrent.includes('opus')) ||
          (m.label && m.label.toLowerCase().includes('gpt-oss') && normCurrent.includes('gpt-oss'));
        const isAvailable = m.available;

        card.className = 'agy-other-card';
        if (isCurrent) card.classList.add('is-current');
        else if (isAvailable) card.classList.add('is-available');

        const tagText = isCurrent ? t('otherTagCurrent') : (isAvailable ? t('otherTagAvailable') : t('otherTagLocked'));
        const tagClass = isCurrent ? 'tag-current' : (isAvailable ? 'tag-avail' : 'tag-locked');

        card.innerHTML = `
          <span class="agy-other-name"></span>
          <span class="agy-other-tag ${tagClass}"></span>
        `;
        // 模型名来自宿主应用，使用 textContent 避免 HTML 注入
        const nameSpan = card.querySelector('.agy-other-name');
        nameSpan.textContent = m.label;
        nameSpan.title = m.label;
        card.querySelector('.agy-other-tag').textContent = tagText;

        if (!isAvailable) {
          card.onclick = (e) => {
            e.stopPropagation();
            hideSettingsPopover();
            showToast(t('toastModelUnauthorized', m.label), 'warning');
          };
        } else if (m.hasEffort) {
          card.onclick = (e) => {
            e.stopPropagation();
            showEffortPopover(card, m.label);
          };
        } else {
          card.onclick = (e) => {
            e.stopPropagation();
            hideSettingsPopover();
            window.__selectRealModel(m.label);
          };
        }

        otherGrid.appendChild(card);
      });
    }

    updateOtherModelsHintUI();
  }

  // 打开模态框（纯净打开，绝不点击原生触发器）
  function openModal(e) {
    if (e) {
      try { e.preventDefault(); } catch (_) {}
      try { e.stopPropagation(); } catch (_) {}
    }
    let overlay = document.getElementById('agy-periodic-modal-overlay');
    if (!overlay) {
      createModal();
      overlay = document.getElementById('agy-periodic-modal-overlay');
    }
    hideSettingsPopover();
    applyModalI18n();
    getCurrentActiveModel();
    initModelMappings();
    renderAll();

    // 其他可用模型默认始终保持折叠收起状态，点击标题栏时才展开
    if (window.__setOtherModelsExpanded) {
      window.__setOtherModelsExpanded(false);
    }

    overlay.style.display = 'flex';
    void overlay.offsetWidth;
    overlay.classList.add('active');
  }

  function closeModal() {
    hideEffortPopover();
    hideSettingsPopover();
    const overlay = document.getElementById('agy-periodic-modal-overlay');
    if (overlay) {
      overlay.classList.remove('active');
      setTimeout(() => {
        if (!overlay.classList.contains('active')) {
          overlay.style.display = 'none';
        }
      }, 240);
    }
  }

  // 初始化（针对系统冷启动与重启场景，等待系统与 DOM 彻底加载就绪）
  function init() {
    function bootstrap() {
      if (window.__agyElementsObserver) {
        try { window.__agyElementsObserver.disconnect(); } catch (_) {}
      }
      if (window.__agyElementsHeartbeat) {
        try { clearInterval(window.__agyElementsHeartbeat); } catch (_) {}
      }

      injectStyles();
      createModal();
      initModelMappings();
      getCurrentActiveModel();
      updateTriggerButton();
      renderAll();
      if (window.__setOtherModelsExpanded) window.__setOtherModelsExpanded(false);

      function syncTriggerDisplay() {
        const { nativeTrigger, mountParent } = getComposerContainer();
        const btn = document.getElementById('agy-custom-model-trigger');
        if (nativeTrigger && (!btn || (mountParent && !mountParent.contains(btn)))) {
          updateTriggerButton();
        } else if (nativeTrigger) {
          const prev = currentModelName;
          getCurrentActiveModel();
          if (currentModelName !== prev) {
            updateTriggerButton();
          }
        }
      }

      // 1. MutationObserver 监听 DOM 树变化（防抖且不监听 characterData，彻底根除打字掉帧）
      let scheduled = false;
      const observer = new MutationObserver(() => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
          scheduled = false;
          syncTriggerDisplay();
        });
      });
      observer.observe(document.body, { childList: true, subtree: true });
      window.__agyElementsObserver = observer;

      // 2. 定时心跳自愈兜底（每 1200ms 检测一次，防任何未被 MutationObserver 捕获的 React 虚拟 DOM 刷新）
      window.__agyElementsHeartbeat = setInterval(syncTriggerDisplay, 1200);

      window.__ALL_ELEMENTS = ALL_ELEMENTS;
      window.__LANTHANIDES = LANTHANIDES;
      window.__ACTINIDES = ACTINIDES;
      window.__openElementsModal = openModal;
      window.__closeElementsModal = closeModal;
      window.__setElementsLang = setLang;
      window.__getElementsLang = () => currentLang;
      window.__agyElementsCleanup = () => {
        try { if (window.__agyElementsObserver) window.__agyElementsObserver.disconnect(); } catch (_) {}
        try { if (window.__agyElementsHeartbeat) clearInterval(window.__agyElementsHeartbeat); } catch (_) {}
        try { if (escKeyHandler) { document.removeEventListener('keydown', escKeyHandler); escKeyHandler = null; } } catch (_) {}
        try { document.getElementById('agy-periodic-modal-overlay')?.remove(); } catch (_) {}
        try { document.getElementById('agy-effort-popover')?.remove(); } catch (_) {}
        try { document.getElementById('agy-custom-model-trigger')?.remove(); } catch (_) {}
        // 同步移除注入的样式与提示条，避免外部调用清理后残留样式/提示残留
        try { document.getElementById('agy-light-periodic-styles')?.remove(); } catch (_) {}
        try { document.getElementById('agy-model-toast')?.remove(); } catch (_) {}
      };
      window.__agyElementsVer = UI_VERSION;
      console.log(`[GeminiElements] Pure Clean Periodic Selector Initialized (v${UI_VERSION}, lang=${currentLang}).`);
    }

    // 等待系统与 DOM 彻底加载就绪（针对系统冷启动与重启场景）
    function waitForSystemReady(callback, maxAttempts = 60) {
      let attempts = 0;
      const timer = setInterval(() => {
        attempts++;
        const trigger = document.querySelector('button[data-testid="model-selector-trigger"]');
        const isComplete = document.readyState === 'complete';
        if ((trigger && isComplete) || attempts >= maxAttempts) {
          clearInterval(timer);
          callback();
        }
      }, 250);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => waitForSystemReady(bootstrap));
    } else {
      waitForSystemReady(bootstrap);
    }
  }

  init();
})();
