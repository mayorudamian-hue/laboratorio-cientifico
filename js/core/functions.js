export function getFunctionSamples(mission) {
  const config = mission.funciones;
  if (!config) return [];

  const samples = [];
  const { min, max, paso } = config.rango;

  for (let value = min; value <= max + 0.0001; value += paso) {
    samples.push({
      input: round(value),
      output: round(evaluateMissionFunction(mission, value))
    });
  }

  return samples;
}

export function evaluateMissionFunction(mission, input) {
  const ratio = mission.modelo.resultado / getReferenceInput(mission);
  return Number(input) * ratio;
}

function getReferenceInput(mission) {
  const variables = mission.modelo.variables || {};

  if (typeof variables.diametroModelo === "number") return variables.diametroModelo;
  if (typeof variables.diametroDibujoCelula === "number") return variables.diametroDibujoCelula;
  if (typeof variables.distanciaMapaCm === "number") return variables.distanciaMapaCm;
  if (typeof variables.distanciaKm === "number") return variables.distanciaKm;

  return 1;
}

function round(value) {
  return Math.round(value * 100) / 100;
}
