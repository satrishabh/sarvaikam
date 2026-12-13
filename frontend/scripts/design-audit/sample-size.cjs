// node sample-size.cjs <baseline rate> <rate to detect> [learners per week]
//   e.g. node sample-size.cjs 0.40 0.45 120
// How many learners each version of an A/B test needs before a difference in a rate (activation, return rate) is
// more than chance: two-sided test of two proportions, 5% false-positive rate, 80% power. With a weekly number of
// new learners it also says how many weeks the test would take. Run with no arguments for a table.
const Z_ALPHA = 1.959964; // two-sided, alpha 0.05
const Z_POWER = 0.841621; // power 0.80

function perArm(p1, p2) {
  if (!(p1 > 0 && p1 < 1 && p2 > 0 && p2 < 1) || p1 === p2) throw new Error("rates must be between 0 and 1 and differ");
  const pBar = (p1 + p2) / 2;
  const a = Z_ALPHA * Math.sqrt(2 * pBar * (1 - pBar));
  const b = Z_POWER * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
  return Math.ceil(((a + b) / (p2 - p1)) ** 2);
}

// Self-check against the textbook case: 10% vs 12% needs 3,841 per arm.
if (perArm(0.1, 0.12) !== 3841) throw new Error(`sample-size formula is off: ${perArm(0.1, 0.12)}`);

const [p1, p2, weekly] = process.argv.slice(2).map(Number);
if (p1 && p2) {
  const n = perArm(p1, p2);
  console.log(`${(p1 * 100).toFixed(0)}% -> ${(p2 * 100).toFixed(0)}%: ${n.toLocaleString("en")} learners per version, ${(2 * n).toLocaleString("en")} in all`);
  if (weekly) console.log(`At ${weekly} new learners a week: ${Math.ceil((2 * n) / weekly)} weeks`);
} else {
  const lifts = [0.05, 0.1, 0.15];
  console.log(`| Baseline | ${lifts.map((l) => `+${l * 100} points`).join(" | ")} |`);
  console.log(`|---|${lifts.map(() => "---:").join("|")}|`);
  for (const base of [0.2, 0.3, 0.4, 0.5]) {
    console.log(`| ${base * 100}% | ${lifts.map((l) => perArm(base, base + l).toLocaleString("en")).join(" | ")} |`);
  }
}
