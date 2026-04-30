import { formatNumber, formatScientificText, shouldUseScientific } from "./formatters.js";

export function buildGuideHelpers(mission, constants) {
  const variables = resolveVariables(mission.modelo.variables || {}, constants);
  const scientificItems = Object.entries(variables)
    .filter(([, value]) => typeof value === "number" && shouldUseScientific(value))
    .map(([name, value]) => `${formatLabel(name)}: ${formatNumber(value, { maximumFractionDigits: 4 })} = ${formatScientificText(value)}`);
  const helpers = [
    {
      title: "Datos del modelo",
      items: Object.entries(variables).map(([name, value]) => `${formatLabel(name)}: ${formatValue(value)}`)
    }
  ];

  if (mission.modelo.tipo === "escala") {
    helpers.push({
      title: "Conversiones útiles",
      items: [
        "Distancia real en cm = distancia del mapa x escala",
        "100 cm = 1 m",
        "Cuadras aproximadas = metros reales / metros por cuadra"
      ]
    });
  }

  if (mission.modelo.tipo === "movimiento") {
    helpers.push({
      title: "Conversiones útiles",
      items: [
        "Tiempo en horas = distancia / velocidad",
        "1 hora = 60 minutos",
        "Si la velocidad está en km/h, usa la distancia en km"
      ]
    });
  }

  if (mission.modelo.tipo === "proporcion") {
    helpers.push({
      title: "Relación proporcional",
      items: [
        "Compara dos tamaños en la misma unidad",
        "Factor de escala = tamaño del modelo / tamaño real",
        "Nueva medida del modelo = medida real x factor de escala"
      ]
    });
  }

  helpers.push({
    title: "Chequeos rápidos",
    items: [
      "¿La unidad final coincide con lo que pide la pregunta?",
      "¿El resultado parece razonable frente a tu predicción?",
      "¿Usaste la misma escala en todo el modelo?"
    ]
  });

  helpers.push({
    title: "Notación científica",
    items: [
      "Escribe un número como coeficiente x 10^exponente.",
      "El coeficiente queda entre 1 y 10.",
      ...(scientificItems.length ? scientificItems : ["Usa el convertidor para practicar con cualquier número del modelo."])
    ]
  });

  return helpers;
}

export function buildGuideConverters(mission) {
  const scientificConverter = {
    id: "decimal-cientifica",
    title: "Decimal a notación científica",
    label: "Número decimal",
    unit: "",
    placeholder: "Ej: 384400",
    outputs: [
      { label: "Notación científica", unit: "", calculate: formatScientificText }
    ]
  };

  if (mission.modelo.tipo === "movimiento") {
    return [
      scientificConverter,
      {
        id: "horas-minutos",
        title: "Horas a minutos",
        label: "Horas",
        unit: "h",
        placeholder: "Ej: 0,25",
        outputs: [
          { label: "Minutos", unit: "min", calculate: (value) => value * 60 }
        ]
      }
    ];
  }

  if (mission.modelo.tipo === "escala") {
    return [
      scientificConverter,
      {
        id: "cm-m-km",
        title: "Centímetros reales a m/km",
        label: "Centímetros reales",
        unit: "cm",
        placeholder: "Ej: 30000",
        outputs: [
          { label: "Metros", unit: "m", calculate: (value) => value / 100 },
          { label: "Kilómetros", unit: "km", calculate: (value) => value / 100000 }
        ]
      }
    ];
  }

  const fractionConverter = {
    id: "proporcion",
    title: "Fracción a porcentaje",
    label: "Fracción",
    unit: "",
    placeholder: "Ej: 0,3",
    outputs: [
      { label: "Porcentaje", unit: "%", calculate: (value) => value * 100 }
    ]
  };
  const centimetersConverter = {
    id: "cm-m",
    title: "Centímetros a metros",
    label: "Centímetros",
    unit: "cm",
    placeholder: "Ej: 300",
    outputs: [
      { label: "Metros", unit: "m", calculate: (value) => value / 100 }
    ]
  };

  if (mission.modelo.variables?.distanciaReal) {
    return [scientificConverter, centimetersConverter, fractionConverter];
  }

  return [scientificConverter, fractionConverter];
}

function resolveVariables(variables, constants) {
  return Object.fromEntries(
    Object.entries(variables).map(([name, value]) => [name, resolveValue(value, constants)])
  );
}

function resolveValue(value, constants) {
  if (typeof value !== "string") return value;
  const [group, key] = value.split(".");
  return constants?.[group]?.[key] ?? value;
}

function formatLabel(value) {
  const labels = {
    distanciaReal: "Distancia real",
    diametroReal: "Diámetro real",
    diametroModelo: "Diámetro del modelo",
    diametroCelulaReal: "Diámetro real de la célula",
    diametroNucleoReal: "Diámetro real del núcleo",
    diametroDibujoCelula: "Diámetro del dibujo",
    distanciaMapaCm: "Distancia en el mapa",
    escalaMapa: "Escala del mapa",
    metrosPorCuadra: "Metros por cuadra",
    distanciaKm: "Distancia",
    velocidadKmH: "Velocidad"
  };

  if (labels[value]) return labels[value];

  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (letter) => letter.toUpperCase());
}

function formatValue(value) {
  if (typeof value === "number") {
    return formatNumber(value, { maximumFractionDigits: 2 });
  }

  return value;
}
