# Essential UI regression coverage

This suite protects the contracts whose failure would make Hosanna applications
visibly or functionally unusable. It deliberately does not mirror every sample
rig or every unit-test permutation.

## Coverage layers

## Protected contracts

## Assertion policy

Content and state are exact: IDs, labels, selected indexes, serialized rows,
route state, bitmap status, and focus targets must match. Geometry is exact
where the rig explicitly owns dimensions; native decoded bitmap dimensions are
required to be positive because platform decoders may report different backing
sizes. Timing is expressed as an observable condition with a deadline and a
short stability window. Tests do not use arbitrary sleeps.

HTTP and streaming-content permutations stay below this launched suite unless a
real integration contract requires them. Network-dependent tests should use a
controlled local fixture and may tolerate completion timing, never incorrect
content.

## Intentionally excluded

- Every cosmetic variant of every rig.
- Exhaustive data permutations already covered by unit tests.
- Animation frame-by-frame comparison and performance benchmarking.
- Uncontrolled public HTTP endpoints or live service credentials.
- Automated claims that MCP key injection proves a physical television remote,
  Back/Exit policy, repeat, long press, color, or media-key behavior.
- Broad visual snapshots. Only the ten stable four-platform certification
  states become rendering baselines. Promotion requires human review of all 40
  cells followed by explicit promotion of that exact matrix ID; child tests
  never update those baselines directly.

New coverage belongs here when a regression can break a primary user journey,
roku-simulator behavior, focus/input routing, rendering state, or collection
semantics. Prefer adding an exact semantic assertion to an existing journey
before creating another expensive launched scenario.
