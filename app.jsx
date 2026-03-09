const { useEffect, useMemo, useRef, useState } = React;
const Engine = window.CoreWarEngine;

const PRESETS = {
  impVsDwarf: {
    label: 'Imp vs Dwarf',
    a: `;redcode-94
;name Imp
;author A.K. Dewdney
MOV 0, 1`,
    b: `;redcode-94
;name Dwarf
;author Example
ADD #4, 3
MOV 2, @2
JMP -2
DAT 0, 0`,
  },
  silkVsStone: {
    label: 'Silk mini vs Stone mini',
    a: `;redcode-94
;name Silk Mini
;author Demo
SPL 1
MOV }-1, >-1
JMP -2`,
    b: `;redcode-94
;name Stone Mini
;author Demo
STEP EQU 5
loop  MOV bomb, @ptr
      ADD #STEP, ptr
      JMP loop
ptr   DAT 0, 20
bomb  DAT 0, 0`,
  },
  scannerVsImp: {
    label: 'Scanner vs Imp',
    a: `;redcode-94
;name Tiny Scanner
;author Demo
step   EQU 12
scan   SEQ.I step, step+4
       JMP hit
       ADD #step, scan
       JMP scan
hit    MOV bomb, @scan
       JMP scan
bomb   DAT 0, 0`,
    b: `;redcode-94
;name Imp Ring
;author Demo
MOV.I 0, 1`,
  },
  forLoopDemo: {
    label: 'FOR/ROF demo',
    a: `;redcode-94
;name FOR Demo
STEP EQU 4
i FOR 4
  DAT #i, #STEP*i
ROF
MOV 0, 1`,
    b: `;redcode-94
;name Nopper
NOP
JMP 0`,
  },
};

const WARRIOR_LIBRARY = {
  daredevil: {
    label: 'DAREDEVIL',
    code: `;redcode-94b
;assert 1
;name DAREDEVIL
;strategy EMPATAR
;date 2022-Feb-25
;version 1
		org main

dare:		dat #0, #5
cero:		dat #0, #0
counter:		dat #0, #500

imp:		mov 0, 1

main:		mov imp, @counter
		spl @counter-1
		add #800, counter
		add #1, cero
		seq @dare, @cero
		jmp main`,
  },
  motherland: {
    label: 'MOTHERLAND',
    code: `;redcode-94b
;assert 1
;name MOTHERLAND
;strategy kill_the_opponent
;date 2022-Feb-25
;version 1

	org loop

bomb: 	dat #0, #12

loop:	add #121, bomb
	mov bomb, @bomb
	jmp loop`,
  },
  magoReal: {
    label: 'MAGO DEL TIEMPO R',
    code: `;redcode
;name MAGO DEL TIEMPO R
;version 2

gate equ -10
step equ 1252
time equ 1930

coso   spl  0,     <gate+1
       mov  coso, @2
       add #step,   1
       mov  patapum, <1 - (step*time)
       jmp  -3,     0
       mov  1,     <coso-16
       
patapum  dat <gate-2, <gate-3
end coso`,
  },
  magoTiempo: {
    label: 'EL SABIO OSCURO',
    code: `;redcode-94b
;assert 1
;name EL SABIO OSCURO
;kill <NEW_WARRIOR>
;strategy kill_the_opponent
;date 2019-Feb-06
;version 1


SRC	mov	 FIX,	-1	;set up the SouRCe counter (and do bonus attack)
CPY	mov	@SRC-1,	<DST	;fat, unrolled loop to copy...
	mov	<SRC-1,	<DST	;does it in 15 cycles
	mov	<SRC-1,	<DST
	mov	<SRC-1,	<DST
	djn	 CPY,	 SRC-1
DST	spl	 @DST,	 5000	;activate new copy
HNT	jmz	 HNT,	<DST	;search for a new spot...
	jmp	 SRC		;copy again
FIX	dat	 #0,	 #12	;this is the starting value for SRC-1
	dat	 #0,	 #0	;death-dealin' data
	dat	 #0,	 #1
	end	 SRC`,
  },
};

const THEME_PRESETS = {
  nebula: {
    label: 'Nebula',
    ui: {
      bg: '#07111f',
      bg2: '#0d1728',
      panel: '#101b30',
      panel2: '#14233f',
      line: '#253759',
      text: '#edf4ff',
      muted: '#9bb0ce',
      accent: '#7dd3fc',
      win: '#34d399',
      draw: '#fbbf24',
      danger: '#f87171',
    },
    core: {
      empty: '#182235',
      dat: '#253041',
      ownerA: '#155e75',
      ownerB: '#9a3412',
      writeA: '#16b6d4',
      writeB: '#fb923c',
      readA: '#cffafe',
      readB: '#ffedd5',
      execA: '#8be9fd',
      execB: '#fdba74',
      ipA: '#67e8f9',
      ipB: '#fed7aa',
      ipBoth: '#ffffff',
      hover: '#ffffff',
    },
  },
  matrix: {
    label: 'Matrix',
    ui: {
      bg: '#05110a',
      bg2: '#0b1a11',
      panel: '#0f1812',
      panel2: '#122117',
      line: '#1f4630',
      text: '#e8fff1',
      muted: '#95c7a5',
      accent: '#86efac',
      win: '#4ade80',
      draw: '#facc15',
      danger: '#f87171',
    },
    core: {
      empty: '#0d1711',
      dat: '#1d2d23',
      ownerA: '#0e9f6e',
      ownerB: '#65a30d',
      writeA: '#34d399',
      writeB: '#a3e635',
      readA: '#d1fae5',
      readB: '#ecfccb',
      execA: '#6ee7b7',
      execB: '#bef264',
      ipA: '#a7f3d0',
      ipB: '#d9f99d',
      ipBoth: '#ffffff',
      hover: '#ffffff',
    },
  },
  ember: {
    label: 'Ember',
    ui: {
      bg: '#16090b',
      bg2: '#231014',
      panel: '#2a1218',
      panel2: '#351720',
      line: '#5a2634',
      text: '#fff1f3',
      muted: '#e4b2bb',
      accent: '#fda4af',
      win: '#fb7185',
      draw: '#fbbf24',
      danger: '#f43f5e',
    },
    core: {
      empty: '#2a1519',
      dat: '#402127',
      ownerA: '#7c3aed',
      ownerB: '#ea580c',
      writeA: '#a78bfa',
      writeB: '#fb923c',
      readA: '#ede9fe',
      readB: '#ffedd5',
      execA: '#c4b5fd',
      execB: '#fdba74',
      ipA: '#ddd6fe',
      ipB: '#fed7aa',
      ipBoth: '#ffffff',
      hover: '#ffffff',
    },
  },
  glacier: {
    label: 'Glacier',
    ui: {
      bg: '#081320',
      bg2: '#122031',
      panel: '#152536',
      panel2: '#1a3045',
      line: '#2e5270',
      text: '#eef8ff',
      muted: '#9bc3dc',
      accent: '#7dd3fc',
      win: '#38bdf8',
      draw: '#facc15',
      danger: '#f87171',
    },
    core: {
      empty: '#152635',
      dat: '#274158',
      ownerA: '#06b6d4',
      ownerB: '#2563eb',
      writeA: '#22d3ee',
      writeB: '#60a5fa',
      readA: '#cffafe',
      readB: '#dbeafe',
      execA: '#67e8f9',
      execB: '#93c5fd',
      ipA: '#a5f3fc',
      ipB: '#bfdbfe',
      ipBoth: '#ffffff',
      hover: '#ffffff',
    },
  },
};

const UI_COLOR_FIELDS = [
  ['bg', 'Fondo'],
  ['bg2', 'Fondo 2'],
  ['panel', 'Panel'],
  ['panel2', 'Control'],
  ['line', 'Borde'],
  ['text', 'Texto'],
  ['muted', 'Texto suave'],
  ['accent', 'Acento'],
  ['win', 'Victoria'],
  ['draw', 'Empate'],
  ['danger', 'Derrota'],
];

const CORE_COLOR_FIELDS = [
  ['empty', 'Vacío'],
  ['dat', 'DAT'],
  ['ownerA', 'Propiedad A'],
  ['ownerB', 'Propiedad B'],
  ['writeA', 'Escritura A'],
  ['writeB', 'Escritura B'],
  ['readA', 'Lectura A'],
  ['readB', 'Lectura B'],
  ['execA', 'Ejecución A'],
  ['execB', 'Ejecución B'],
  ['ipA', 'IP A'],
  ['ipB', 'IP B'],
  ['ipBoth', 'IP doble'],
  ['hover', 'Hover'],
];

function cloneTheme(theme) {
  return {
    label: theme.label,
    ui: { ...theme.ui },
    core: { ...theme.core },
  };
}

function safeJsonParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function readStoredTheme() {
  try {
    const preset = localStorage.getItem('corewar.themePreset');
    const custom = safeJsonParse(localStorage.getItem('corewar.themeCustom'), null);
    if (custom && custom.ui && custom.core) {
      return { preset: preset || 'nebula', theme: custom };
    }
  } catch {}
  return { preset: 'nebula', theme: cloneTheme(THEME_PRESETS.nebula) };
}

function readStoredText(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value == null ? fallback : value;
  } catch {
    return fallback;
  }
}

function summarizeQueue(queue) {
  if (!queue.length) return 'vacía';
  const preview = queue.slice(0, 10).join(', ');
  return queue.length > 10 ? `${preview}…` : preview;
}

function summarizeCoreOwnership(coreOwnership) {
  if (!coreOwnership) return 'A: 0 · B: 0';
  return `A: ${coreOwnership.A || 0} · B: ${coreOwnership.B || 0}`;
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function settingsFrom(maxCycles, preferMoreCoreOnDraw = false) {
  return {
    ...Engine.DEFAULT_SETTINGS,
    maxCycles: clamp(Number(maxCycles) || Engine.DEFAULT_SETTINGS.maxCycles, 1, 500000),
    preferMoreCoreOnDraw: !!preferMoreCoreOnDraw,
  };
}

function validateSource(source, settings) {
  try {
    const compiled = Engine.compileWarrior(source, settings);
    return { ok: true, compiled };
  } catch (error) {
    return { ok: false, error: error?.message || String(error) };
  }
}

function buildValidationView(result) {
  if (!result) return null;
  if (!result.ok) return { ok: false, error: result.error };
  const compiled = result.compiled;
  return {
    ok: true,
    name: compiled.metadata.name || 'Nameless',
    author: compiled.metadata.author || '—',
    length: compiled.length,
    entryPoint: compiled.entryPoint,
    pin: compiled.pin == null ? '—' : compiled.pin,
    labels: Object.keys(compiled.labels || {}).length,
  };
}

function buildFilename(source, fallback) {
  const nameLine = source.split(/\r?\n/).find((line) => /^\s*;\s*name\s+/i.test(line));
  const raw = nameLine ? nameLine.replace(/^\s*;\s*name\s+/i, '').trim() : fallback;
  const safe = raw.toLowerCase().replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '');
  return `${safe || fallback}.red`;
}

function downloadTextFile(filename, text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function buildNewWarriorTemplate(side) {
  return `;redcode-94b
;name Nuevo Guerrero ${side}
;author Tu nombre
;strategy Describe aquí tu idea

        ORG start

start   MOV 0, 1
        JMP start

END start`;
}

function App() {
  const storedTheme = useMemo(() => readStoredTheme(), []);
  const [themePreset, setThemePreset] = useState(storedTheme.preset);
  const [theme, setTheme] = useState(storedTheme.theme);
  const [presetKey, setPresetKey] = useState('impVsDwarf');
  const [libraryKeyA, setLibraryKeyA] = useState('');
  const [libraryKeyB, setLibraryKeyB] = useState('');
  const [codeA, setCodeA] = useState(() => readStoredText('corewar.draft.A', PRESETS.impVsDwarf.a));
  const [codeB, setCodeB] = useState(() => readStoredText('corewar.draft.B', PRESETS.impVsDwarf.b));
  const [maxCycles, setMaxCycles] = useState(80000);
  const [runDelay, setRunDelay] = useState(8);
  const [running, setRunning] = useState(false);
  const [turboActive, setTurboActive] = useState(false);
  const [preferMoreCoreOnDraw, setPreferMoreCoreOnDraw] = useState(false);
  const [hoverIndex, setHoverIndex] = useState(null);
  const [validationA, setValidationA] = useState(null);
  const [validationB, setValidationB] = useState(null);
  const [notice, setNotice] = useState('');
  const [winnerModalOpen, setWinnerModalOpen] = useState(false);

  const canvasRef = useRef(null);
  const timerRef = useRef(null);
  const fileInputARef = useRef(null);
  const fileInputBRef = useRef(null);

  const [sim, setSim] = useState(() => {
    const settings = settingsFrom(80000, false);
    const compiledA = Engine.compileWarrior(PRESETS.impVsDwarf.a, settings);
    const compiledB = Engine.compileWarrior(PRESETS.impVsDwarf.b, settings);
    return { ...Engine.createBattle(compiledA, compiledB, settings) };
  });

  useEffect(() => {
    const root = document.documentElement;
    Object.entries(theme.ui).forEach(([key, value]) => root.style.setProperty(`--${key}`, value));
    try {
      localStorage.setItem('corewar.themePreset', themePreset);
      localStorage.setItem('corewar.themeCustom', JSON.stringify(theme));
    } catch {}
  }, [theme, themePreset]);

  useEffect(() => {
    try {
      localStorage.setItem('corewar.draft.A', codeA);
      localStorage.setItem('corewar.draft.B', codeB);
    } catch {}
  }, [codeA, codeB]);

  useEffect(() => {
    if (!(running || turboActive)) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }

    const delay = turboActive ? 16 : clamp(Number(runDelay) || 8, 1, 1000);
    timerRef.current = setInterval(() => {
      setSim((prev) => {
        const next = turboActive ? Engine.runSteps(prev, 120) : Engine.stepBattle(prev);
        return { ...next };
      });
    }, delay);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [running, turboActive, runDelay]);

  useEffect(() => {
    if (sim.halted) {
      setRunning(false);
      setTurboActive(false);
    }
  }, [sim.halted]);

  useEffect(() => {
    if (sim.halted) setWinnerModalOpen(true);
  }, [sim.halted, sim.cycle]);

  const hoverCell = useMemo(() => {
    if (hoverIndex == null) return null;
    return sim.core[hoverIndex] || null;
  }, [hoverIndex, sim]);

  const currentIPs = useMemo(() => {
    const set = new Set();
    sim.queues.A.forEach((v) => set.add(`A:${v}`));
    sim.queues.B.forEach((v) => set.add(`B:${v}`));
    return set;
  }, [sim]);

  const warriorNames = useMemo(() => ({
    A: sim.warriors?.[0]?.name || 'Guerrero A',
    B: sim.warriors?.[1]?.name || 'Guerrero B',
  }), [sim.warriors]);

  const winnerMeta = useMemo(() => {
    if (sim.winner === 'A') return sim.warriors?.[0] || null;
    if (sim.winner === 'B') return sim.warriors?.[1] || null;
    return null;
  }, [sim.winner, sim.warriors]);

  const modalData = useMemo(() => {
    if (!sim.halted) return null;
    if (sim.winner === 'A' || sim.winner === 'B') {
      const winnerName = sim.winner === 'A' ? warriorNames.A : warriorNames.B;
      const author = winnerMeta?.author?.trim() || 'Autoría no indicada';
      return {
        className: sim.winner === 'A' ? 'modal-a' : 'modal-b',
        overline: 'Batalla terminada',
        title: winnerName,
        subtitle: sim.winner === 'A' ? 'Victoria del Guerrero A' : 'Victoria del Guerrero B',
        author,
        reason: sim.winReason || 'Victoria confirmada.',
      };
    }
    return {
      className: 'modal-draw',
      overline: 'Batalla terminada',
      title: 'Empate',
      subtitle: 'No hubo un vencedor único',
      author: 'Sin autoría ganadora',
      reason: sim.winReason || 'La batalla terminó sin ganador.',
    };
  }, [sim, warriorNames, winnerMeta]);

  const outcome = useMemo(() => {
    const aliveA = sim.queues.A.length;
    const aliveB = sim.queues.B.length;
    if (!sim.halted) {
      return {
        className: 'outcome-live',
        overline: 'Combate en curso',
        title: `${warriorNames.A} vs ${warriorNames.B}`,
        subtitle: sim.message,
        emblem: '⚔️',
        details: `Procesos vivos — A: ${aliveA} · B: ${aliveB} · Núcleo — ${summarizeCoreOwnership(sim.coreOwnership)}`,
      };
    }
    if (sim.winner === 'A') {
      return {
        className: 'outcome-a',
        overline: 'Victoria total',
        title: `${warriorNames.A} gana`,
        subtitle: sim.winReason || 'B ha desaparecido completamente.',
        emblem: 'A',
        details: `${warriorNames.B} queda fuera del core. Núcleo final — ${summarizeCoreOwnership(sim.coreOwnership)}`,
      };
    }
    if (sim.winner === 'B') {
      return {
        className: 'outcome-b',
        overline: 'Victoria total',
        title: `${warriorNames.B} gana`,
        subtitle: sim.winReason || 'A ha desaparecido completamente.',
        emblem: 'B',
        details: `${warriorNames.A} queda fuera del core. Núcleo final — ${summarizeCoreOwnership(sim.coreOwnership)}`,
      };
    }
    if (sim.winReason && /desaparecieron completamente/i.test(sim.winReason)) {
      return {
        className: 'outcome-draw',
        overline: 'Aniquilación mutua',
        title: 'Empate absoluto',
        subtitle: sim.winReason,
        emblem: '✦',
        details: `Ningún proceso sobrevivió. Núcleo final — ${summarizeCoreOwnership(sim.coreOwnership)}`,
      };
    }
    return {
      className: 'outcome-draw',
      overline: 'Límite alcanzado',
      title: 'Empate técnico',
      subtitle: sim.winReason || 'La batalla terminó sin ganador.',
      emblem: '═',
      details: `Ciclos ejecutados: ${sim.cycle}`,
    };
  }, [sim, warriorNames]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const cols = 100;
    const rows = Math.ceil(sim.settings.coreSize / cols);
    const cellW = width / cols;
    const cellH = height / rows;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = theme.ui.bg;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < sim.core.length; i += 1) {
      const cell = sim.core[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = col * cellW;
      const y = row * cellH;
      let fill = theme.core.empty;

      if (cell.owner === 'A') fill = theme.core.ownerA;
      if (cell.owner === 'B') fill = theme.core.ownerB;
      if (!cell.owner && cell.op === 'DAT') fill = theme.core.dat;

      const lastExec = sim.visual.lastExecBy[i];
      const lastWrite = sim.visual.lastWriteBy[i];
      const lastRead = sim.visual.lastReadBy[i];

      if (lastWrite === 'A') fill = theme.core.writeA;
      if (lastWrite === 'B') fill = theme.core.writeB;
      if (lastExec === 'A') fill = theme.core.execA;
      if (lastExec === 'B') fill = theme.core.execB;

      ctx.fillStyle = fill;
      ctx.fillRect(x, y, Math.max(1, cellW - 1), Math.max(1, cellH - 1));

      if (lastRead) {
        ctx.fillStyle = lastRead === 'A' ? theme.core.readA : theme.core.readB;
        ctx.fillRect(x + cellW * 0.33, y + cellH * 0.33, Math.max(1, cellW * 0.22), Math.max(1, cellH * 0.22));
      }

      const hasA = currentIPs.has(`A:${i}`);
      const hasB = currentIPs.has(`B:${i}`);
      if (hasA || hasB) {
        ctx.strokeStyle = hasA && hasB ? theme.core.ipBoth : hasA ? theme.core.ipA : theme.core.ipB;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(x + 0.5, y + 0.5, Math.max(1, cellW - 2), Math.max(1, cellH - 2));
      }

      if (hoverIndex === i) {
        ctx.strokeStyle = theme.core.hover;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 0.5, y + 0.5, Math.max(1, cellW - 2), Math.max(1, cellH - 2));
      }
    }
  }, [sim, hoverIndex, currentIPs, theme]);

  function handleCanvasMove(event) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const cols = 100;
    const rows = Math.ceil(sim.settings.coreSize / cols);
    const cellW = rect.width / cols;
    const cellH = rect.height / rows;
    const col = clamp(Math.floor(x / cellW), 0, cols - 1);
    const row = clamp(Math.floor(y / cellH), 0, rows - 1);
    const index = row * cols + col;
    if (index < sim.settings.coreSize) setHoverIndex(index);
  }

  function setThemeFromPreset(key) {
    setThemePreset(key);
    setTheme(cloneTheme(THEME_PRESETS[key]));
  }

  function updateUiColor(field, value) {
    setTheme((prev) => ({ ...prev, ui: { ...prev.ui, [field]: value } }));
  }

  function updateCoreColor(field, value) {
    setTheme((prev) => ({ ...prev, core: { ...prev.core, [field]: value } }));
  }

  function validateSide(side) {
    const source = side === 'A' ? codeA : codeB;
    const result = validateSource(source, settingsFrom(maxCycles, preferMoreCoreOnDraw));
    const view = buildValidationView(result);
    if (side === 'A') setValidationA(view);
    else setValidationB(view);
    setNotice(result.ok ? `El guerrero ${side} compila correctamente.` : `Error en ${side}: ${result.error}`);
    return result;
  }

  function validateBoth() {
    const resultA = validateSource(codeA, settingsFrom(maxCycles, preferMoreCoreOnDraw));
    const resultB = validateSource(codeB, settingsFrom(maxCycles, preferMoreCoreOnDraw));
    setValidationA(buildValidationView(resultA));
    setValidationB(buildValidationView(resultB));
    return { resultA, resultB };
  }

  function compileBattle(keepRunning = false) {
    const settings = settingsFrom(maxCycles, preferMoreCoreOnDraw);
    const resultA = validateSource(codeA, settings);
    const resultB = validateSource(codeB, settings);
    setValidationA(buildValidationView(resultA));
    setValidationB(buildValidationView(resultB));

    if (!resultA.ok || !resultB.ok) {
      setRunning(false);
      const errors = [resultA.ok ? null : `A: ${resultA.error}`, resultB.ok ? null : `B: ${resultB.error}`].filter(Boolean).join(' | ');
      setNotice(`Error de compilación: ${errors}`);
      return;
    }

    const battle = Engine.createBattle(resultA.compiled, resultB.compiled, settings);
    setWinnerModalOpen(false);
    setSim({ ...battle });
    setRunning(keepRunning);
    setNotice('Compilación correcta. Batalla preparada.');
  }

  function loadPreset(key) {
    setPresetKey(key);
    setCodeA(PRESETS[key].a);
    setCodeB(PRESETS[key].b);
    setValidationA(null);
    setValidationB(null);
    setLibraryKeyA('');
    setLibraryKeyB('');
    setWinnerModalOpen(false);
    setRunning(false);
    setNotice(`Preset cargado: ${PRESETS[key].label}.`);
  }

  function loadLibraryWarrior(side, key) {
    if (!key || !WARRIOR_LIBRARY[key]) return;
    const code = WARRIOR_LIBRARY[key].code;
    if (side === 'A') {
      setLibraryKeyA(key);
      setCodeA(code);
      setValidationA(null);
    } else {
      setLibraryKeyB(key);
      setCodeB(code);
      setValidationB(null);
    }
    setWinnerModalOpen(false);
    setRunning(false);
    setNotice(`Guerrero ${side} cargado: ${WARRIOR_LIBRARY[key].label}.`);
  }

  function newWarrior(side) {
    const code = buildNewWarriorTemplate(side);
    if (side === 'A') {
      setLibraryKeyA('');
      setCodeA(code);
      setValidationA(null);
    } else {
      setLibraryKeyB('');
      setCodeB(code);
      setValidationB(null);
    }
    setWinnerModalOpen(false);
    setRunning(false);
    setNotice(`Plantilla nueva creada para ${side}.`);
  }

  function stepOnce() {
    setRunning(false);
    setTurboActive(false);
    setWinnerModalOpen(false);
    setSim((prev) => ({ ...Engine.stepBattle(prev) }));
  }

  function stepBatch(count) {
    setRunning(false);
    setTurboActive(false);
    setWinnerModalOpen(false);
    setSim((prev) => ({ ...Engine.runSteps(prev, count) }));
  }

  function toggleTurbo() {
    if (!sim.halted) setTurboActive((value) => !value);
  }

  function toggleCoreTiebreak() {
    setPreferMoreCoreOnDraw((value) => {
      const next = !value;
      setSim((prev) => ({ ...prev, settings: { ...prev.settings, preferMoreCoreOnDraw: next } }));
      setNotice(next ? 'Desempate por núcleo activado.' : 'Desempate por núcleo desactivado.');
      return next;
    });
  }

  function saveWarriorLocal(side) {
    const source = side === 'A' ? codeA : codeB;
    const key = `corewar.saved.${side}`;
    const payload = {
      code: source,
      savedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(key, JSON.stringify(payload));
      setNotice(`Guerrero ${side} guardado en local.`);
    } catch {
      setNotice(`No se pudo guardar el guerrero ${side} en local.`);
    }
  }

  function loadWarriorLocal(side) {
    try {
      const raw = localStorage.getItem(`corewar.saved.${side}`);
      if (!raw) {
        setNotice(`No hay un guerrero guardado en local para ${side}.`);
        return;
      }
      const data = JSON.parse(raw);
      if (side === 'A') setCodeA(data.code || '');
      else setCodeB(data.code || '');
      setNotice(`Guerrero ${side} cargado desde local.`);
    } catch {
      setNotice(`No se pudo cargar el guerrero ${side} desde local.`);
    }
  }

  function exportWarrior(side) {
    const source = side === 'A' ? codeA : codeB;
    downloadTextFile(buildFilename(source, `warrior-${side.toLowerCase()}`), source);
    setNotice(`Guerrero ${side} exportado a archivo.`);
  }

  function importWarrior(side, event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      if (side === 'A') {
        setLibraryKeyA('');
        setCodeA(text);
      }
      else {
        setLibraryKeyB('');
        setCodeB(text);
      }
      setNotice(`Guerrero ${side} importado desde ${file.name}.`);
      event.target.value = '';
    };
    reader.onerror = () => {
      setNotice(`No se pudo importar el archivo para ${side}.`);
      event.target.value = '';
    };
    reader.readAsText(file, 'utf-8');
  }

  const activeMessage = notice ? `${notice}${sim.message ? ` · ${sim.message}` : ''}` : sim.message;

  return (
    <div className="app-shell">

      <main className="layout">
        <section className="left-column">
          <div className="panel controls-panel">
            <div className="row wrap gap">
              <div>
                <label className="label">Preset</label>
                <select value={presetKey} onChange={(e) => loadPreset(e.target.value)}>
                  {Object.entries(PRESETS).map(([key, preset]) => (
                    <option key={key} value={key}>{preset.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Máx. ciclos</label>
                <input type="number" min="1" max="500000" value={maxCycles} onChange={(e) => setMaxCycles(e.target.value)} />
              </div>
              <div>
                <label className="label">Delay ms</label>
                <input type="number" min="1" max="1000" value={runDelay} onChange={(e) => setRunDelay(e.target.value)} />
              </div>
              <div>
                <label className="label">Validación</label>
                <button onClick={validateBoth}>Validar A+B</button>
              </div>
            </div>
            <div className="row wrap gap action-row">
              <button onClick={() => compileBattle(false)}>Compilar</button>
              <button onClick={() => { if (sim.halted) compileBattle(true); else setRunning((v) => !v); }}>
                {running ? 'Pausar' : 'Run'}
              </button>
              <button onClick={stepOnce}>Step</button>
              <button onClick={() => stepBatch(100)}>Step x100</button>
              <button
                className={`turbo-button ${turboActive ? 'active' : ''}`}
                onClick={toggleTurbo}
                aria-pressed={turboActive}
                title="Alterna turbo"
              >
                {turboActive ? 'Turbo ON' : 'Turbo'}
              </button>
              <button
                className={`turbo-button ${preferMoreCoreOnDraw ? 'active' : ''}`}
                onClick={toggleCoreTiebreak}
                aria-pressed={preferMoreCoreOnDraw}
                title="Si hay empate, gana quien ocupe más núcleo"
              >
                {preferMoreCoreOnDraw ? 'Desempate por núcleo ON' : 'Desempate por núcleo'}
              </button>
              <button onClick={() => compileBattle(false)}>Reset batalla</button>
            </div>
            <div className="message-banner">{activeMessage || 'Listo.'}</div>
          </div>

          <div className="panel editors-panel">
            <div className="editor-grid">
              <div>
                <div className="editor-header"><strong>Guerrero A</strong><span className="chip chip-a">A</span></div>
                <div className="editor-actions" style={{ marginTop: 0, marginBottom: 10 }}>
                  <select value={libraryKeyA} onChange={(e) => loadLibraryWarrior('A', e.target.value)}>
                    <option value="">Seleccionar guerrero…</option>
                    {Object.entries(WARRIOR_LIBRARY).map(([key, warrior]) => (
                      <option key={key} value={key}>{warrior.label}</option>
                    ))}
                  </select>
                </div>
                <textarea value={codeA} onChange={(e) => { setLibraryKeyA(''); setCodeA(e.target.value); }} spellCheck="false" />
                <div className="editor-actions">
                  <button onClick={() => newWarrior('A')}>Nuevo guerrero</button>
                  <button onClick={() => validateSide('A')}>Validar</button>
                  <button onClick={() => saveWarriorLocal('A')}>Guardar local</button>
                  <button onClick={() => loadWarriorLocal('A')}>Cargar local</button>
                  <button onClick={() => exportWarrior('A')}>Exportar</button>
                  <button onClick={() => fileInputARef.current?.click()}>Importar</button>
                  <input ref={fileInputARef} type="file" accept=".red,.txt,.rc,*/*" hidden onChange={(e) => importWarrior('A', e)} />
                </div>
                {validationA && (
                  <div className={`validation-card ${validationA.ok ? 'validation-ok' : 'validation-error'}`}>
                    {validationA.ok ? (
                      <>
                        <strong>{validationA.name}</strong>
                        {validationA.author && validationA.author !== 'No indicada' && <span>Autor: {validationA.author}</span>}
                        <span>Longitud: {validationA.length}</span>
                        <span>Entry: {validationA.entryPoint}</span>
                        <span>PIN: {validationA.pin}</span>
                      </>
                    ) : (
                      <>
                        <strong>No compila</strong>
                        <span>{validationA.error}</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div>
                <div className="editor-header"><strong>Guerrero B</strong><span className="chip chip-b">B</span></div>
                <div className="editor-actions" style={{ marginTop: 0, marginBottom: 10 }}>
                  <select value={libraryKeyB} onChange={(e) => loadLibraryWarrior('B', e.target.value)}>
                    <option value="">Seleccionar guerrero…</option>
                    {Object.entries(WARRIOR_LIBRARY).map(([key, warrior]) => (
                      <option key={key} value={key}>{warrior.label}</option>
                    ))}
                  </select>
                </div>
                <textarea value={codeB} onChange={(e) => { setLibraryKeyB(''); setCodeB(e.target.value); }} spellCheck="false" />
                <div className="editor-actions">
                  <button onClick={() => newWarrior('B')}>Nuevo guerrero</button>
                  <button onClick={() => validateSide('B')}>Validar</button>
                  <button onClick={() => saveWarriorLocal('B')}>Guardar local</button>
                  <button onClick={() => loadWarriorLocal('B')}>Cargar local</button>
                  <button onClick={() => exportWarrior('B')}>Exportar</button>
                  <button onClick={() => fileInputBRef.current?.click()}>Importar</button>
                  <input ref={fileInputBRef} type="file" accept=".red,.txt,.rc,*/*" hidden onChange={(e) => importWarrior('B', e)} />
                </div>
                {validationB && (
                  <div className={`validation-card ${validationB.ok ? 'validation-ok' : 'validation-error'}`}>
                    {validationB.ok ? (
                      <>
                        <strong>{validationB.name}</strong>
                        {validationB.author && validationB.author !== 'No indicada' && <span>Autor: {validationB.author}</span>}
                        <span>Longitud: {validationB.length}</span>
                        <span>Entry: {validationB.entryPoint}</span>
                        <span>PIN: {validationB.pin}</span>
                      </>
                    ) : (
                      <>
                        <strong>No compila</strong>
                        <span>{validationB.error}</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="panel core-panel collapsible">
            <details open>
              <summary>Core y memoria</summary>
              <div className="collapsible-body">
                <div className="panel-title-row">
                  <h2>Core</h2>
                  <div className="legend">
                    <span><i className="swatch" style={{ background: theme.core.ownerA }}></i>A</span>
                    <span><i className="swatch" style={{ background: theme.core.ownerB }}></i>B</span>
                    <span><i className="swatch" style={{ background: theme.core.readA }}></i>Read</span>
                    <span><i className="swatch" style={{ background: theme.core.execA }}></i>Exec/IP</span>
                  </div>
                </div>
            <canvas
              ref={canvasRef}
              width="1000"
              height="800"
              className="core-canvas"
              onMouseMove={handleCanvasMove}
              onMouseLeave={() => setHoverIndex(null)}
            />
            <div className="inspector-grid">
              <div className="inspect-box">
                <div className="inspect-label">Inspector</div>
                {hoverCell ? (
                  <div>
                    <div><strong>Celda:</strong> {hoverIndex}</div>
                    <div><strong>Instrucción:</strong> {Engine.formatInstruction(hoverCell)}</div>
                    <div><strong>Owner:</strong> {hoverCell.owner || 'ninguno'}</div>
                    <div><strong>Fuente:</strong> {hoverCell.source || 'memoria / modificada'}</div>
                  </div>
                ) : (
                  <div>Mueve el ratón sobre el core.</div>
                )}
              </div>
              <div className="inspect-box">
                <div className="inspect-label">Última ejecución</div>
                {sim.lastStep ? (
                  <div>
                    <div><strong>Ciclo:</strong> {sim.lastStep.cycle}</div>
                    <div><strong>Guerrero:</strong> {sim.lastStep.warrior}</div>
                    <div><strong>IP:</strong> {sim.lastStep.ip}</div>
                    <div><strong>Instr:</strong> {sim.lastStep.instruction}</div>
                    <div><strong>Src/Dst:</strong> {sim.lastStep.sourceAddr} / {sim.lastStep.destAddr}</div>
                    <div><strong>Resultado:</strong> {sim.lastStep.summary}</div>
                  </div>
                ) : (
                  <div>Aún no hay pasos ejecutados.</div>
                )}
              </div>
            </div>
              </div>
            </details>
          </div>
        </section>

        <aside className="right-column">
          <div className="panel status-panel">
            <h2>Estado</h2>
            <div className={`outcome-hero ${outcome.className}`}>
              <div className="outcome-emblem">{outcome.emblem}</div>
              <div className="outcome-content">
                <div className="outcome-overline">{outcome.overline}</div>
                <div className="outcome-title">{outcome.title}</div>
                <div className="outcome-subtitle">{outcome.subtitle}</div>
                <div className="outcome-details">{outcome.details}</div>
              </div>
            </div>
            <div className="stats-grid">
              <div className="stat-card"><span>Ciclo</span><strong>{sim.cycle}</strong></div>
              <div className="stat-card"><span>Procesos A</span><strong>{sim.queues.A.length}</strong></div>
              <div className="stat-card"><span>Procesos B</span><strong>{sim.queues.B.length}</strong></div>
              <div className="stat-card"><span>Resultado</span><strong>{sim.winner || 'En curso'}</strong></div>
            </div>
            <div className={`result-box ${sim.winner === 'A' ? 'result-a' : sim.winner === 'B' ? 'result-b' : sim.winner === 'Empate' ? 'result-draw' : ''}`}>
              <div className="result-title">Resolución</div>
              <div>{sim.winReason || 'La batalla sigue abierta.'}</div>
            </div>
            <div className="queue-box">
              <div><strong>Cola A:</strong> {summarizeQueue(sim.queues.A)}</div>
              <div><strong>Cola B:</strong> {summarizeQueue(sim.queues.B)}</div>
              <div><strong>Núcleo ocupado:</strong> {summarizeCoreOwnership(sim.coreOwnership)}</div>
            </div>
          </div>

          <div className="panel palette-panel collapsible">
            <details open>
              <summary>Paletas</summary>
              <div className="collapsible-body">
                <div className="panel-title-row">
                  <h2>Paletas</h2>
                  <button onClick={() => setThemeFromPreset(themePreset)}>Restaurar preset</button>
                </div>
            <div className="row wrap gap">
              <div>
                <label className="label">Preset visual</label>
                <select value={themePreset} onChange={(e) => setThemeFromPreset(e.target.value)}>
                  {Object.entries(THEME_PRESETS).map(([key, preset]) => (
                    <option key={key} value={key}>{preset.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="palette-columns">
              <div>
                <div className="inspect-label">General</div>
                <div className="color-grid">
                  {UI_COLOR_FIELDS.map(([field, label]) => (
                    <label className="color-item" key={field}>
                      <span>{label}</span>
                      <input type="color" value={theme.ui[field]} onChange={(e) => updateUiColor(field, e.target.value)} />
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div className="inspect-label">Core</div>
                <div className="color-grid">
                  {CORE_COLOR_FIELDS.map(([field, label]) => (
                    <label className="color-item" key={field}>
                      <span>{label}</span>
                      <input type="color" value={theme.core[field]} onChange={(e) => updateCoreColor(field, e.target.value)} />
                    </label>
                  ))}
                </div>
              </div>
            </div>
              </div>
            </details>
          </div>

          <div className="panel debugger-panel">
            <h2>Depurador</h2>
            <div className="debug-log">
              {sim.debugLog.length === 0 && <div className="debug-row empty">Sin trazas todavía.</div>}
              {sim.debugLog.map((entry, idx) => (
                <div key={`${entry.cycle}-${idx}`} className={`debug-row ${entry.warrior === 'A' ? 'debug-a' : entry.warrior === 'B' ? 'debug-b' : ''}`}>
                  <div className="debug-top">
                    <span>#{entry.cycle}</span>
                    <span>{entry.warrior}</span>
                    <span>@{entry.ip}</span>
                  </div>
                  <div className="debug-instr">{entry.instruction}</div>
                  <div className="debug-summary">{entry.summary}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel notes-panel">
            <h2>Soporte del motor</h2>
            <ul>
              <li>Opcodes: DAT, MOV, ADD, SUB, MUL, DIV, MOD, JMP, JMZ, JMN, DJN, SEQ/CMP, SNE, SLT, SPL, NOP, LDP, STP.</li>
              <li>Modos: #, $, @, *, &lt;, &gt;, {'{'} y {'}'}.</li>
              <li>Modificadores: .A, .B, .AB, .BA, .F, .X, .I.</li>
              <li>Editor libre de guerreros con validación de compilación, guardado local, exportación e importación.</li>
              <li>Turbo seleccionable y resolución visual mejorada de victoria, derrota o empate.</li>
            </ul>
          </div>
        </aside>
      </main>
      {winnerModalOpen && modalData && (
        <div className="modal-backdrop" onClick={() => setWinnerModalOpen(false)}>
          <div className={`modal-card ${modalData.className}`} onClick={(e) => e.stopPropagation()}>
            <div className="modal-hero">
              <div className="modal-overline">{modalData.overline}</div>
              <div className="modal-title">{modalData.title}</div>
              <div className="modal-subtitle">{modalData.subtitle}</div>
              <div className="modal-author">{modalData.author}</div>
              <div className="modal-reason">{modalData.reason}</div>
            </div>
            <div className="modal-actions">
              <button onClick={() => setWinnerModalOpen(false)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
