# Portfolio architecture

Start with `docs/handoff/portfolio-scenarios.md` for the product contract and `registry.ts` for the executable scenario inventory.

- `model.ts` defines domains, archetypes, normalized lifecycle vocabulary, typed blocks, and scenario metadata.
- `registry.ts` owns scenario identities and coverage metadata. Review controls, the coverage matrix, validation, and generated tests should consume it.
- `master.tsx` renders the category-agnostic documentation reference through `buildMasterPortfolioItem`, `PortfolioMasterPair`, and separate `PortfolioItemShell` card/detail presentations. It is not a registry domain, scenario, fixture, provenance class, or replacement for category evidence.
- Domain adapters own source terminology and evidence. They do not own shell layout.
- Production cards and details are the primary renderers. The documentation workspace must render those same components or the existing shipping Portfolio document during migration.

The live registry contains 75 scenarios: the immutable original 68 protected records plus seven documented additions. Additive coverage must never rewrite a protected ID. Culture/general and Contest expose explicit Won/Lost entry controls while keeping source facts separate; their Void result remains Decision required. A Streak voided pick remains Active, so it is not an entry-level Void result.

When adding a state, decide whether its behavior is universal, archetype-owned, or domain-owned; add its registry entry and parity groups; update the in-context production component; then update the canonical documentation and tests in the same change.
