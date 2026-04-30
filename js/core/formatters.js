const NUMBER_FORMAT = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 4 });

export function formatNumber(value, options = {}) {
  return new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: options.maximumFractionDigits ?? 2
  }).format(value);
}

export function shouldUseScientific(value) {
  const absolute = Math.abs(Number(value));
  return absolute >= 10000 || (absolute > 0 && absolute < 0.01);
}

export function formatScientificText(value) {
  const parts = getScientificParts(value);
  if (!parts) return "--";

  return `${parts.coefficient} x 10^${parts.exponent}`;
}

export function formatScientificHtml(value) {
  const parts = getScientificParts(value);
  if (!parts) return "--";

  return `${parts.coefficient} &times; 10<sup>${parts.exponent}</sup>`;
}

function getScientificParts(value) {
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue)) return null;
  if (numberValue === 0) {
    return { coefficient: "0", exponent: 0 };
  }

  const exponent = Math.floor(Math.log10(Math.abs(numberValue)));
  const coefficient = numberValue / (10 ** exponent);

  return {
    coefficient: NUMBER_FORMAT.format(coefficient),
    exponent
  };
}
