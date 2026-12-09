// Scenario identifiers and asset metadata
export type ScenarioType = 'carretera_recta' | 'cruce_4_vias' | 'cruce_en_t' | 'rotonda_4_salidas';

export interface ScenarioPathData {
  name: string;
  url: string;
}

export const scenarioPathsMap: Record<ScenarioType, ScenarioPathData> = {
  carretera_recta: {
    name: 'Carretera recta',
    url: '/src/assets/scenarios/carretera_recta.svg',
  },
  cruce_4_vias: {
    name: 'Cruce de 4 vías',
    url: '/src/assets/scenarios/cruce_4_vias.svg',
  },
  cruce_en_t: {
    name: 'Cruce en T',
    url: '/src/assets/scenarios/cruce_en_t.svg',
  },
  rotonda_4_salidas: {
    name: 'Rotonda con 4 salidas',
    url: '/src/assets/scenarios/rotonda_4_salidas.svg',
  },
};
