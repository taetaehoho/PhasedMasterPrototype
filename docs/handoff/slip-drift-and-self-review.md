# Slip drift and self-review

## Expectations and observations are separate

The structured documentation describes the target. Domain adapters configure the shipping components. The audit page does not treat adapter metadata as proof that the implementation complies.

The focused review visibly reports whether its expected shipping fixture is present. Registry validation separately catches missing fixtures, missing domain classifications, missing rationales, unapproved differences, lost funding fixtures, and incomplete cross-cutting invariants. A mismatch is flagged to the product owner; documentation is not silently edited to match the renderer.

## Intended differences

Shared customer outcomes are the default. A difference is permitted only when its dimension, reason, contract source, and product-owner approval are recorded. Current baseline dimensions are terminology, composition, grouping, surface, settlement, and policy.

Examples include Crypto timed-window composition, domain-specific unavailable language, and policy-controlled mixed funding. Presentation or implementation drift without one of these documented reasons is unnecessary drift.

## Concise public status

The page exposes a compact status such as:

> 40/40 scenarios · 16/16 funding fixtures · 13 intentional differences · 0 unexplained issues

Detailed explanations remain in each scenario's expectation panel and the structured contract so the page stays understandable to an outsider.

## Atomic update rule

Behavioral documentation and the affected in-context prototype component move atomically. Updating a documented label, summary, expected behavior, applicability, variant, fixture, or allowed difference updates the page that consumes it. If the new expectation requires a shipping behavior change, the component change and verification land with the documentation change.
