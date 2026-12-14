import rectaUrl from './scenarios/carretera_recta.svg';
import cruce4Url from './scenarios/cruce_4_vias.svg';
import cruceTUrl from './scenarios/cruce_en_t.svg';
import rotondaUrl from './scenarios/rotonda_4_salidas.svg';

// Scenario identifiers and asset metadata
export type ScenarioType = 'carretera_recta' | 'cruce_4_vias' | 'cruce_en_t' | 'rotonda_4_salidas';

export interface ScenarioPathData {
  name: string;
  url: string;
}

export const scenarioPathsMap: Record<ScenarioType, ScenarioPathData> = {
  carretera_recta: {
    name: 'Carretera recta',
    url: rectaUrl,
  },
  cruce_4_vias: {
    name: 'Cruce de 4 vías',
    url: cruce4Url,
  },
  cruce_en_t: {
    name: 'Cruce en T',
    url: cruceTUrl,
  },
  rotonda_4_salidas: {
    name: 'Rotonda con 4 salidas',
    url: rotondaUrl,
  },
};
