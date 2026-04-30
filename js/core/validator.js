export function validatePrediction(mission, values) {
  const errors = {};

  mission.prediccion.preguntas.forEach((question) => {
    const value = values[question.id];

    if (question.tipo === "number") {
      const numberValue = Number(value);
      if (value === "" || value === null || Number.isNaN(numberValue)) {
        errors[question.id] = "Ingresa una estimación numérica.";
      } else if (typeof question.min === "number" && numberValue < question.min) {
        errors[question.id] = `Debe ser mayor o igual a ${question.min}.`;
      }
    }

    if (question.tipo === "textarea") {
      const text = String(value || "").trim();
      if (!text) {
        errors[question.id] = "Escribe tu razonamiento antes de avanzar.";
      } else if (question.minLength && text.length < question.minLength) {
        errors[question.id] = `Agrega al menos ${question.minLength} caracteres.`;
      }
    }
  });

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}
