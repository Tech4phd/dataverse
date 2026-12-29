// WHO Child Growth Standards, expanded weight-for-length and weight-for-height LMS tables.
// https://www.who.int/tools/child-growth-standards/standards/weight-for-length-height
function childWhz(weight, measuredCm, sex, ageMonths, position) {
  const sexKey = { Boy: 'boys', Girl: 'girls' }[sex];
  if (!sexKey || !(weight > 0) || !(measuredCm > 0) || !Number.isInteger(ageMonths) ||
      ageMonths < 0 || ageMonths >= 60 || !['length', 'height'].includes(position)) return null;
  const useLength = ageMonths < 24;
  // WHO converts standing height to length (+0.7 cm) under 24 months, and the reverse thereafter.
  const adjustment = useLength && position === 'height' ? 0.7 :
    !useLength && position === 'length' ? -0.7 : 0;
  const table = whoWhzReference[(useLength ? 'wfl-' : 'wfh-') + sexKey];
  const index = Math.round((measuredCm + adjustment) * 10) - table.start;
  const row = table.ms[index];
  if (!row) return null;
  const [median, spread] = row;
  const l = table.l;
  let score = Math.expm1(l * Math.log(weight / median)) / (l * spread);
  // WHO extends the LMS curve linearly beyond ±3 SD using the distance between SD 2 and SD 3.
  if (Math.abs(score) > 3) {
    const sign = Math.sign(score);
    const kgAt = z => median * (1 + l * spread * z) ** (1 / l);
    const at3 = kgAt(3 * sign);
    score = 3 * sign + (weight - at3) / Math.abs(at3 - kgAt(2 * sign));
  }
  return Number.isFinite(score) ? score : null;
}

function childWhzStatus(score) {
  if (score < -3) return 'Severe Acute Malnutrition (SAM)';
  if (score < -2) return 'Moderate Acute Malnutrition (MAM)';
  if (score > 2) return 'Overweight';
  return 'Normal Nutritional Status';
}
