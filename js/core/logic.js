export function canOpenGuide(progress) {
  const estimate = progress.prediction?.estimacion;
  return estimate !== undefined && estimate !== null && String(estimate).trim() !== "";
}

export function canCompare(mission, progress) {
  const viewedSteps = Array.isArray(progress.guideStepsViewed) ? progress.guideStepsViewed : [];
  return canOpenGuide(progress) && progress.guideCompleted && viewedSteps.length >= mission.guia.length;
}

export function compareAnswer(mission, progress) {
  const estimate = Number(progress.prediction.estimacion);
  const correct = Number(mission.modelo.resultado);
  const difference = estimate - correct;
  const absoluteDifference = Math.abs(difference);
  const withinTolerance = absoluteDifference <= Number(mission.modelo.tolerancia || 0);

  return {
    estimate,
    correct,
    difference,
    absoluteDifference,
    withinTolerance,
    conceptual: buildConceptualMessage(difference, withinTolerance)
  };
}

function buildConceptualMessage(difference, withinTolerance) {
  if (withinTolerance) {
    return "Tu modelo mental quedó muy cerca del modelo matemático. Revisa qué comparación te ayudó.";
  }

  if (difference > 0) {
    return "Tu estimación fue mayor que el modelo. Puede haber una escala imaginada demasiado amplia.";
  }

  return "Tu estimación fue menor que el modelo. Puede haber una distancia o proporción subestimada.";
}
