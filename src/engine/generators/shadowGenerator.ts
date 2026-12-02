import { SVG_PALETTE, wrapOptionSvg } from '../svg/primitives';
import { nextSvgUid, pick, shuffle } from '../utils/random';
import { type DifficultyLevel } from '../../types/profile';
import { type Question, type QuestionOption } from '../../types/question';

interface BotConfig {
  antType: 'bulb' | 'fork' | 'none';
  armSide: 'upLeft' | 'upRight' | 'bothDown';
  wingType: 'fin' | 'round' | 'none';
  footType: 'claw' | 'wheel';
  prop: 'none' | 'flagLeft' | 'starRight';
}

function botKey(c: BotConfig): string {
  return `${c.antType}|${c.armSide}|${c.wingType}|${c.footType}|${c.prop}`;
}

function renderBot(
  cfg: BotConfig,
  bodyColor: { hex: string; light: string },
  silhouette: boolean,
  highlightCallouts = false
): string {
  const f1 = silhouette ? '#0F172A' : bodyColor.hex;
  const f2 = silhouette ? '#0F172A' : bodyColor.light;
  const f3 = silhouette ? '#0F172A' : '#F59E0B';
  const st = silhouette ? '#0F172A' : '#1A2238';

  let ant = '';
  if (cfg.antType === 'bulb') {
    ant = `<line x1="50" y1="26" x2="50" y2="12" stroke="${st}" stroke-width="4" stroke-linecap="round"/>
           <circle cx="50" cy="10" r="5" fill="${f3}" stroke="${st}" stroke-width="2"/>`;
  } else if (cfg.antType === 'fork') {
    ant = `<path d="M50,26 L50,18 L40,10 M50,18 L60,10" fill="none" stroke="${st}" stroke-width="4" stroke-linecap="round"/>`;
  }

  let wings = '';
  if (cfg.wingType === 'fin') {
    wings = `<polygon points="30,45 14,62 30,68" fill="${f3}" stroke="${st}" stroke-width="2.5"/>
             <polygon points="70,45 86,62 70,68" fill="${f3}" stroke="${st}" stroke-width="2.5"/>`;
  } else if (cfg.wingType === 'round') {
    wings = `<circle cx="22" cy="56" r="7.5" fill="${f3}" stroke="${st}" stroke-width="2.5"/>
             <circle cx="78" cy="56" r="7.5" fill="${f3}" stroke="${st}" stroke-width="2.5"/>`;
  }

  let arms = '';
  if (cfg.armSide === 'upLeft') {
    arms = `<path d="M30,48 L15,30" stroke="${st}" stroke-width="5" stroke-linecap="round"/>
            <path d="M70,48 L84,65" stroke="${st}" stroke-width="5" stroke-linecap="round"/>`;
  } else if (cfg.armSide === 'upRight') {
    arms = `<path d="M30,48 L16,65" stroke="${st}" stroke-width="5" stroke-linecap="round"/>
            <path d="M70,48 L85,30" stroke="${st}" stroke-width="5" stroke-linecap="round"/>`;
  } else {
    arms = `<path d="M30,48 L16,66" stroke="${st}" stroke-width="5" stroke-linecap="round"/>
            <path d="M70,48 L84,66" stroke="${st}" stroke-width="5" stroke-linecap="round"/>`;
  }

  let feet = '';
  if (cfg.footType === 'claw') {
    feet = `<path d="M40,74 L40,88 M34,88 L46,88" stroke="${st}" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M60,74 L60,88 M54,88 L66,88" stroke="${st}" stroke-width="4.5" stroke-linecap="round"/>`;
  } else {
    feet = `<circle cx="40" cy="84" r="6" fill="${st}"/>
            <circle cx="60" cy="84" r="6" fill="${st}"/>`;
  }

  let propSvg = '';
  if (cfg.prop === 'flagLeft') {
    propSvg = `<line x1="15" y1="30" x2="15" y2="14" stroke="${st}" stroke-width="3" stroke-linecap="round"/>
               <polygon points="15,14 27,19 15,24" fill="${f3}" stroke="${st}" stroke-width="1.5"/>`;
  } else if (cfg.prop === 'starRight') {
    propSvg = `<circle cx="85" cy="28" r="6" fill="${f3}" stroke="${st}" stroke-width="2"/>`;
  }

  const face = silhouette
    ? ''
    : `
      <rect x="37" y="31" width="26" height="10" rx="5" fill="#1E293B"/>
      <circle cx="44" cy="36" r="2.5" fill="#38BDF8"/>
      <circle cx="56" cy="36" r="2.5" fill="#38BDF8"/>
      <rect x="40" y="52" width="20" height="14" rx="4" fill="#FFFFFF" opacity="0.8"/>`;

  const callouts = highlightCallouts
    ? `<circle cx="50" cy="14" r="11" fill="none" stroke="#00B8D9" stroke-width="2" stroke-dasharray="3 2"/>
       <circle cx="20" cy="46" r="14" fill="none" stroke="#FFB800" stroke-width="2" stroke-dasharray="3 2"/>`
    : '';

  return `${ant}${arms}${wings}${feet}${propSvg}
    <rect x="33" y="25" width="34" height="22" rx="8" fill="${f2}" stroke="${st}" stroke-width="2.5"/>
    <rect x="30" y="45" width="40" height="30" rx="8" fill="${f1}" stroke="${st}" stroke-width="2.5"/>
    ${face}${callouts}`;
}

export function generateShadowQuestion(difficulty: DifficultyLevel): Question {
  const bodyColor = pick(SVG_PALETTE);
  const antTypes: BotConfig['antType'][] = ['bulb', 'fork', 'none'];
  const armSides: BotConfig['armSide'][] = ['upLeft', 'upRight', 'bothDown'];
  const wingTypes: BotConfig['wingType'][] =
    difficulty === 'rookie' ? ['fin'] : ['fin', 'round', 'none'];
  const footTypes: BotConfig['footType'][] =
    difficulty === 'rookie' ? ['claw'] : ['claw', 'wheel'];
  const props: BotConfig['prop'][] =
    difficulty === 'captain' ? ['flagLeft', 'starRight', 'none'] : ['none'];

  const target: BotConfig = {
    antType: pick(antTypes),
    armSide: pick(armSides),
    wingType: pick(wingTypes),
    footType: pick(footTypes),
    prop: pick(props),
  };

  const used = new Set<string>([botKey(target)]);
  const distractors: BotConfig[] = [];

  const mutations: BotConfig[] = [
    { ...target, antType: antTypes.find((a) => a !== target.antType) ?? 'fork' },
    { ...target, armSide: armSides.find((a) => a !== target.armSide) ?? 'upRight' },
    {
      ...target,
      wingType:
        wingTypes.length > 1
          ? wingTypes.find((w) => w !== target.wingType) ?? 'round'
          : target.wingType,
      antType: antTypes[(antTypes.indexOf(target.antType) + 2) % antTypes.length],
    },
    {
      ...target,
      footType: target.footType === 'claw' ? 'wheel' : 'claw',
    },
    {
      ...target,
      prop: target.prop === 'flagLeft' ? 'starRight' : 'flagLeft',
    },
  ];

  for (const m of mutations) {
    const k = botKey(m);
    if (!used.has(k) && distractors.length < 3) {
      used.add(k);
      distractors.push(m);
    }
  }

  while (distractors.length < 3) {
    const fallback: BotConfig = {
      antType: pick(antTypes),
      armSide: pick(armSides),
      wingType: pick(wingTypes),
      footType: pick(footTypes),
      prop: pick(props),
    };
    const k = botKey(fallback);
    if (!used.has(k)) {
      used.add(k);
      distractors.push(fallback);
    }
  }

  const rawOptions = shuffle([
    { cfg: target, isCorrect: true },
    ...distractors.map((cfg) => ({ cfg, isCorrect: false })),
  ]);

  const options: QuestionOption[] = rawOptions.map((item, idx) => ({
    id: nextSvgUid(`shd_opt_${idx}`),
    svg: wrapOptionSvg(renderBot(item.cfg, bodyColor, true)),
    isCorrect: item.isCorrect,
    label: botKey(item.cfg),
  }));

  const antDesc =
    target.antType === 'bulb'
      ? 'yuvarlak uçlu tek anten'
      : target.antType === 'fork'
        ? 'çatal anten'
        : 'antensiz düz kafa';
  const armDesc =
    target.armSide === 'upLeft'
      ? 'sol kolu yukarıda'
      : target.armSide === 'upRight'
        ? 'sağ kolu yukarıda'
        : 'iki kolu da aşağıda';

  return {
    id: nextSvgUid('q_shadow'),
    signature: `shadow:${difficulty}:${botKey(target)}`,
    category: 'shadow',
    difficulty,
    badgeLabel: 'Gölge Bulma',
    title: 'Robotun Gölgesi Hangisi?',
    prompt: 'Yukarıdaki uzay robotunun gerçek gölgesini (siluetini) dikkatlice bul!',
    questionSvg: wrapOptionSvg(renderBot(target, bodyColor, false), '#F1F5F9'),
    solutionSvg: wrapOptionSvg(renderBot(target, bodyColor, false, true), '#F1F5F9'),
    options,
    correctIndex: options.findIndex((o) => o.isCorrect),
    hint: 'Önce antenine, sonra yukarı kalkan koluna ve yan kanatlarına sırayla bak!',
    explanation: `Gölge sorularında dış çizgilere tek tek bakılır: Robotumuzun ${antDesc} ve ${armDesc}. Diğer şıklarda anten, kol veya kanat şekli değiştirilmiş.`,
  };
}
