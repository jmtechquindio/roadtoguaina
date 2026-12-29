export interface MusicTrack {
  id: number | 'intro';
  title: string;
  bpm: number;
  chords: number[][];      // MIDI note numbers for warm pad chords (4 steps/bars cycle)
  arpeggio: number[][];    // 8 eighth-note steps per bar (0 = rest)
  melody: Array<Array<{ step: number; note: number; durSteps: number }>>; // per bar (0..7)
  bass: number[];          // root note per bar
  drumPattern: number[];   // 8 eighth-note hits: 0=none, 1=deep, 2=mid, 3=rim
  shakerPattern: number[]; // 8 eighth-note accents (0..1)
  marimbaType: OscillatorType;
  fluteType: OscillatorType;
  padFilterHz: number;
  musicVolume: number;
}

export const MUSIC_TRACKS: Record<string, MusicTrack> = {
  intro: {
    id: 'intro',
    title: 'Amanecer en Mavecure',
    bpm: 78,
    chords: [
      [50, 57, 62, 65], // Dm
      [46, 53, 58, 62], // Bb
      [41, 53, 57, 60], // F
      [48, 55, 60, 62], // Csus2
    ],
    arpeggio: [
      [62, 0, 69, 0, 65, 0, 72, 0],
      [58, 0, 62, 0, 65, 0, 69, 0],
      [60, 0, 65, 0, 69, 0, 74, 0],
      [60, 0, 62, 0, 67, 0, 69, 0],
    ],
    melody: [
      [{ step: 0, note: 74, durSteps: 4 }, { step: 5, note: 72, durSteps: 3 }],
      [{ step: 0, note: 69, durSteps: 5 }],
      [{ step: 0, note: 77, durSteps: 3 }, { step: 4, note: 74, durSteps: 4 }],
      [{ step: 0, note: 72, durSteps: 3 }, { step: 4, note: 69, durSteps: 4 }],
    ],
    bass: [38, 34, 29, 36],
    drumPattern: [1, 0, 0, 0, 2, 0, 0, 0],
    shakerPattern: [0.3, 0, 0.2, 0, 0.35, 0, 0.2, 0],
    marimbaType: 'sine',
    fluteType: 'triangle',
    padFilterHz: 750,
    musicVolume: 0.42,
  },

  1: {
    id: 1,
    title: 'El Despertar del Río Inírida',
    bpm: 90,
    chords: [
      [55, 59, 62, 67], // G
      [52, 55, 59, 62], // Em7
      [48, 55, 59, 64], // Cmaj7
      [50, 57, 62, 66], // D
    ],
    arpeggio: [
      [67, 71, 74, 71, 67, 62, 67, 71],
      [64, 67, 71, 74, 71, 67, 64, 67],
      [60, 64, 67, 71, 72, 71, 67, 64],
      [62, 66, 69, 74, 69, 66, 62, 69],
    ],
    melody: [
      [{ step: 0, note: 79, durSteps: 3 }, { step: 4, note: 76, durSteps: 3 }],
      [{ step: 0, note: 74, durSteps: 4 }, { step: 5, note: 71, durSteps: 2 }],
      [{ step: 0, note: 76, durSteps: 3 }, { step: 4, note: 79, durSteps: 3 }],
      [{ step: 0, note: 74, durSteps: 6 }],
    ],
    bass: [43, 40, 36, 38],
    drumPattern: [1, 0, 0, 2, 0, 0, 2, 0],
    shakerPattern: [0.25, 0.15, 0.3, 0.15, 0.25, 0.15, 0.35, 0.2],
    marimbaType: 'triangle',
    fluteType: 'sine',
    padFilterHz: 950,
    musicVolume: 0.40,
  },

  2: {
    id: 2,
    title: 'Acecho en Caño Bocón',
    bpm: 96,
    chords: [
      [52, 55, 59, 62], // Em
      [48, 52, 55, 59], // Cmaj7
      [50, 54, 57, 62], // D
      [47, 50, 54, 59], // Bm
    ],
    arpeggio: [
      [64, 0, 67, 64, 59, 0, 62, 59],
      [60, 0, 64, 60, 55, 0, 59, 55],
      [62, 0, 66, 62, 57, 0, 62, 57],
      [59, 0, 62, 59, 54, 0, 59, 57],
    ],
    melody: [
      [{ step: 1, note: 71, durSteps: 4 }, { step: 6, note: 69, durSteps: 2 }],
      [{ step: 0, note: 67, durSteps: 5 }],
      [{ step: 2, note: 69, durSteps: 3 }, { step: 6, note: 66, durSteps: 2 }],
      [{ step: 0, note: 64, durSteps: 5 }],
    ],
    bass: [40, 36, 38, 35],
    drumPattern: [1, 0, 3, 0, 1, 0, 2, 0],
    shakerPattern: [0.2, 0.25, 0.2, 0.25, 0.3, 0.2, 0.25, 0.3],
    marimbaType: 'sine',
    fluteType: 'triangle',
    padFilterHz: 600,
    musicVolume: 0.42,
  },

  3: {
    id: 3,
    title: 'Vórtice de San Joaquín',
    bpm: 108,
    chords: [
      [45, 52, 57, 60], // Am
      [41, 48, 53, 57], // F
      [48, 55, 60, 64], // C
      [43, 50, 55, 59], // G
    ],
    arpeggio: [
      [69, 72, 76, 72, 69, 64, 69, 72],
      [65, 69, 72, 69, 65, 60, 65, 69],
      [67, 72, 76, 72, 67, 64, 67, 72],
      [67, 71, 74, 71, 67, 62, 67, 71],
    ],
    melody: [
      [{ step: 0, note: 81, durSteps: 2 }, { step: 3, note: 79, durSteps: 2 }, { step: 6, note: 76, durSteps: 2 }],
      [{ step: 0, note: 77, durSteps: 4 }, { step: 5, note: 76, durSteps: 2 }],
      [{ step: 0, note: 76, durSteps: 2 }, { step: 3, note: 72, durSteps: 2 }, { step: 6, note: 74, durSteps: 2 }],
      [{ step: 0, note: 71, durSteps: 5 }],
    ],
    bass: [33, 29, 36, 31],
    drumPattern: [1, 0, 2, 0, 1, 2, 0, 3],
    shakerPattern: [0.35, 0.25, 0.35, 0.25, 0.35, 0.25, 0.35, 0.25],
    marimbaType: 'triangle',
    fluteType: 'sine',
    padFilterHz: 850,
    musicVolume: 0.40,
  },

  4: {
    id: 4,
    title: 'Aguas Bravas de Zamuro',
    bpm: 126,
    chords: [
      [50, 53, 57, 62], // Dm
      [48, 52, 55, 60], // C
      [55, 58, 62, 65], // Gm7
      [45, 48, 52, 57], // Am
    ],
    arpeggio: [
      [62, 69, 65, 69, 74, 69, 65, 69],
      [60, 67, 64, 67, 72, 67, 64, 67],
      [55, 62, 58, 62, 67, 62, 58, 62],
      [57, 64, 60, 64, 69, 64, 60, 64],
    ],
    melody: [
      [{ step: 0, note: 74, durSteps: 2 }, { step: 2, note: 76, durSteps: 2 }, { step: 4, note: 77, durSteps: 3 }],
      [{ step: 0, note: 76, durSteps: 2 }, { step: 2, note: 72, durSteps: 2 }, { step: 4, note: 74, durSteps: 3 }],
      [{ step: 0, note: 74, durSteps: 3 }, { step: 4, note: 70, durSteps: 3 }],
      [{ step: 0, note: 69, durSteps: 6 }],
    ],
    bass: [38, 36, 43, 33],
    drumPattern: [1, 0, 2, 1, 0, 2, 1, 3],
    shakerPattern: [0.4, 0.3, 0.45, 0.3, 0.4, 0.3, 0.45, 0.35],
    marimbaType: 'triangle',
    fluteType: 'triangle',
    padFilterHz: 900,
    musicVolume: 0.40,
  },

  5: {
    id: 5,
    title: 'Frenesí de Pirañas Rojas',
    bpm: 118,
    chords: [
      [52, 55, 59, 64], // Em
      [53, 57, 60, 65], // F (Phrygian tension)
      [52, 55, 59, 64], // Em
      [50, 53, 57, 62], // Dm
    ],
    arpeggio: [
      [64, 0, 65, 64, 71, 0, 64, 65],
      [65, 0, 69, 65, 72, 0, 69, 65],
      [64, 0, 67, 71, 72, 0, 71, 67],
      [62, 0, 65, 69, 65, 0, 62, 60],
    ],
    melody: [
      [{ step: 0, note: 76, durSteps: 2 }, { step: 3, note: 77, durSteps: 1 }, { step: 4, note: 76, durSteps: 3 }],
      [{ step: 0, note: 77, durSteps: 2 }, { step: 4, note: 72, durSteps: 3 }],
      [{ step: 0, note: 79, durSteps: 2 }, { step: 2, note: 77, durSteps: 2 }, { step: 4, note: 76, durSteps: 3 }],
      [{ step: 0, note: 74, durSteps: 4 }, { step: 5, note: 72, durSteps: 2 }],
    ],
    bass: [40, 41, 40, 38],
    drumPattern: [1, 3, 2, 0, 1, 3, 2, 3],
    shakerPattern: [0.45, 0.25, 0.45, 0.25, 0.45, 0.25, 0.45, 0.3],
    marimbaType: 'triangle',
    fluteType: 'sawtooth',
    padFilterHz: 680,
    musicVolume: 0.38,
  },

  6: {
    id: 6,
    title: 'Canto de la Gran Anaconda',
    bpm: 84,
    chords: [
      [48, 51, 55, 60], // Cm
      [44, 48, 51, 56], // Ab
      [46, 50, 53, 58], // Bb
      [43, 47, 50, 55], // G
    ],
    arpeggio: [
      [60, 0, 63, 0, 67, 63, 0, 60],
      [56, 0, 60, 0, 63, 60, 0, 56],
      [58, 0, 62, 0, 65, 62, 0, 58],
      [55, 0, 59, 0, 62, 59, 0, 55],
    ],
    melody: [
      [{ step: 0, note: 72, durSteps: 5 }, { step: 6, note: 70, durSteps: 2 }],
      [{ step: 0, note: 68, durSteps: 6 }],
      [{ step: 0, note: 70, durSteps: 3 }, { step: 4, note: 67, durSteps: 4 }],
      [{ step: 0, note: 67, durSteps: 6 }],
    ],
    bass: [36, 32, 34, 31],
    drumPattern: [1, 0, 0, 2, 1, 0, 0, 0],
    shakerPattern: [0.25, 0, 0.25, 0, 0.3, 0, 0.2, 0.15],
    marimbaType: 'sine',
    fluteType: 'sine',
    padFilterHz: 520,
    musicVolume: 0.44,
  },

  7: {
    id: 7,
    title: 'Tormenta en el Cañón de Granito',
    bpm: 122,
    chords: [
      [42, 49, 54, 57], // F#m
      [38, 45, 50, 54], // D
      [40, 47, 52, 56], // E
      [49, 52, 56, 61], // C#m
    ],
    arpeggio: [
      [66, 69, 73, 69, 66, 61, 66, 69],
      [62, 66, 69, 66, 62, 57, 62, 66],
      [64, 68, 71, 68, 64, 59, 64, 68],
      [61, 64, 68, 64, 61, 56, 61, 64],
    ],
    melody: [
      [{ step: 0, note: 78, durSteps: 3 }, { step: 4, note: 76, durSteps: 3 }],
      [{ step: 0, note: 74, durSteps: 4 }, { step: 5, note: 73, durSteps: 2 }],
      [{ step: 0, note: 76, durSteps: 3 }, { step: 4, note: 71, durSteps: 3 }],
      [{ step: 0, note: 73, durSteps: 6 }],
    ],
    bass: [30, 26, 28, 37],
    drumPattern: [1, 0, 2, 0, 1, 1, 2, 3],
    shakerPattern: [0.4, 0.3, 0.4, 0.3, 0.45, 0.3, 0.4, 0.35],
    marimbaType: 'triangle',
    fluteType: 'triangle',
    padFilterHz: 650,
    musicVolume: 0.40,
  },

  8: {
    id: 8,
    title: 'Estrella Fluvial del Inírida',
    bpm: 112,
    chords: [
      [46, 53, 58, 62], // Bb
      [48, 55, 60, 64], // C
      [41, 48, 53, 57], // F
      [50, 53, 57, 62], // Dm
    ],
    arpeggio: [
      [70, 74, 77, 74, 70, 65, 70, 74],
      [72, 76, 79, 76, 72, 67, 72, 76],
      [65, 69, 72, 77, 72, 69, 65, 69],
      [62, 65, 69, 74, 69, 65, 62, 65],
    ],
    melody: [
      [{ step: 0, note: 82, durSteps: 3 }, { step: 4, note: 77, durSteps: 3 }],
      [{ step: 0, note: 79, durSteps: 3 }, { step: 4, note: 76, durSteps: 3 }],
      [{ step: 0, note: 77, durSteps: 4 }, { step: 5, note: 74, durSteps: 2 }],
      [{ step: 0, note: 74, durSteps: 6 }],
    ],
    bass: [34, 36, 29, 38],
    drumPattern: [1, 0, 2, 0, 1, 0, 2, 2],
    shakerPattern: [0.3, 0.2, 0.35, 0.2, 0.3, 0.2, 0.35, 0.25],
    marimbaType: 'triangle',
    fluteType: 'sine',
    padFilterHz: 1100,
    musicVolume: 0.42,
  },

  9: {
    id: 9,
    title: 'Furia de Mapiripana',
    bpm: 136,
    chords: [
      [47, 54, 59, 62], // Bm
      [43, 50, 55, 59], // G
      [45, 52, 57, 61], // A
      [42, 49, 54, 58], // F#
    ],
    arpeggio: [
      [71, 74, 78, 74, 71, 66, 71, 74],
      [67, 71, 74, 71, 67, 62, 67, 71],
      [69, 73, 76, 73, 69, 64, 69, 73],
      [66, 70, 73, 70, 66, 61, 66, 70],
    ],
    melody: [
      [{ step: 0, note: 83, durSteps: 2 }, { step: 2, note: 81, durSteps: 2 }, { step: 4, note: 78, durSteps: 3 }],
      [{ step: 0, note: 79, durSteps: 3 }, { step: 4, note: 74, durSteps: 3 }],
      [{ step: 0, note: 81, durSteps: 2 }, { step: 2, note: 76, durSteps: 2 }, { step: 4, note: 78, durSteps: 3 }],
      [{ step: 0, note: 73, durSteps: 6 }],
    ],
    bass: [35, 31, 33, 30],
    drumPattern: [1, 3, 2, 1, 1, 3, 2, 2],
    shakerPattern: [0.45, 0.35, 0.5, 0.35, 0.45, 0.35, 0.5, 0.4],
    marimbaType: 'triangle',
    fluteType: 'triangle',
    padFilterHz: 780,
    musicVolume: 0.40,
  },

  10: {
    id: 10,
    title: 'Los Sagrados Cerros de Mavecure',
    bpm: 116,
    chords: [
      [50, 54, 57, 62], // D
      [45, 52, 57, 61], // A
      [47, 50, 54, 59], // Bm
      [43, 47, 50, 55], // G
    ],
    arpeggio: [
      [62, 66, 69, 74, 78, 74, 69, 66],
      [64, 69, 73, 76, 73, 69, 64, 69],
      [66, 71, 74, 78, 74, 71, 66, 71],
      [67, 71, 74, 79, 74, 71, 67, 71],
    ],
    melody: [
      [{ step: 0, note: 78, durSteps: 3 }, { step: 4, note: 81, durSteps: 3 }],
      [{ step: 0, note: 81, durSteps: 3 }, { step: 4, note: 76, durSteps: 3 }],
      [{ step: 0, note: 78, durSteps: 2 }, { step: 3, note: 74, durSteps: 2 }, { step: 5, note: 78, durSteps: 3 }],
      [{ step: 0, note: 79, durSteps: 3 }, { step: 4, note: 81, durSteps: 4 }],
    ],
    bass: [38, 33, 35, 31],
    drumPattern: [1, 0, 2, 0, 1, 2, 2, 3],
    shakerPattern: [0.35, 0.2, 0.4, 0.2, 0.35, 0.2, 0.4, 0.3],
    marimbaType: 'triangle',
    fluteType: 'sine',
    padFilterHz: 1200,
    musicVolume: 0.44,
  },
};
