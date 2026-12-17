# Inspecting route search

```mermaid
flowchart TD
  A["TouristProblem"] --> B["Search node expansion"]
  B["Search node expansion"] --> C["Edge and visit costs"]
  C["Edge and visit costs"] --> D["Successor heuristic"]
```

[backend/models/state.py](backend/models/state.py) · [backend/algorithms/co2_search.py](backend/algorithms/co2_search.py)

Read expand alongside edge_cost, visit_cost and heuristic. Keep the optimization mode fixed when comparing routes. Use the same attraction set and start state for each comparison.

## Reproduce the check

Run from the repository root after installing the project dependencies.

```sh
python -m pytest -q backend/tests
```

239 backend tests passed locally. Current road conditions remain outside these tests. The [nested planner](https://github.com/rushmanthnalluri/Tourist-Route-Planner) shared the same 97 distinct source blobs at comparison time. Use this root layout for the commands above.
