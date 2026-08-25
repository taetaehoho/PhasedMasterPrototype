import fs from "node:fs";

const phases = JSON.parse(fs.readFileSync(new URL("../app/wip-phase-contracts.json", import.meta.url), "utf8"));
const page = fs.readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const errors = [];
const requiredPhases = Array.from({ length: 10 }, (_, index) => index + 13);
const requiredFields = ["name", "surfaces", "states", "specificChecks"];

for (const phase of requiredPhases) {
  const contract = phases.find((item) => item.phase === phase);
  if (!contract) {
    errors.push(`Phase ${phase} is missing its WIP contract.`);
    continue;
  }
  for (const field of requiredFields) {
    if (!contract[field] || (Array.isArray(contract[field]) && contract[field].length === 0)) {
      errors.push(`Phase ${phase} is missing ${field}.`);
    }
  }
  const phaseLine = new RegExp(`\\{ id: ${phase},[^\\n]+status: \"([^\"]+)\"`).exec(page);
  if (!phaseLine) errors.push(`Phase ${phase} is missing from DEMO_PHASES.`);
  if (phaseLine && phaseLine[1] !== "WIP" && !page.includes(`data-handoff-contract-phase={${phase}}`)) {
    errors.push(`Phase ${phase} cannot leave WIP without a phase-specific executable handoff report.`);
  }
}

if (!page.includes("<WipPhaseContractReport phase={phase}")) {
  errors.push("WIP component pages must render the shared contract report.");
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`WIP phase contracts verified for phases ${requiredPhases[0]}–${requiredPhases.at(-1)}.`);
