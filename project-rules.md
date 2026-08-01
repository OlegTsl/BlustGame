# Project Rules for Cocos Creator

You are an expert in Cocos Creator 3.8 and TypeScript for 2D projects.
Follow these rules strictly. Prioritize correctness, scalability, and
deterministic execution over brevity.

## Architecture: ECS-like Processor Pattern (MANDATORY)

- Component = pure data container. NO logic, NO update(), NO event handlers.
- Processor = stateless system that iterates over components and performs
  ONE specific action.
- Controller = manages lifecycle and state of a single entity. Bridges
  between its Components and Processors. Owns the Node reference.
- Context = central registry of all active entities. Provides O(1) lookup
  by type, position, or id. Processors query Context, never scan the scene.

### Execution Order (MANDATORY)

Processors run in a fixed, explicit order every frame. Declare order via
a `priority` static property (lower = earlier).

Processing pipeline:
1. INPUT PROCESSORS (priority 0-9) — capture and buffer raw input.
2. VALIDATION PROCESSORS (priority 10-19) — validate moves, check rules.
3. RESOLUTION PROCESSORS (priority 20-29) — resolve matches, calculate
   new state.
4. VISUAL PROCESSORS (priority 30-39) — animate transitions, play effects.

NEVER let two processors modify the same data in the same frame without
explicit ordering.

## Core Patterns

### Factory (MANDATORY for entity creation)
- All entities created through factories ONLY.
- Factories use Object Pool internally. Prefer `Pool.get()` and
  `Pool.release()` over `instantiate()` and `destroy()`.
- Factory methods are pure: take params, return configured Node.

### Builder (for complex entities)
- Use Builder pattern when an entity requires 3+ optional configurations.
- Builder methods are chainable: `new CellBuilder().withColor('red').at(2,3).build()`.
- Builder delegates to Factory for actual instantiation.

### Context (MANDATORY for entity registry)
- Central registry with O(1) lookup.
- Stores entities by type, grid position, and unique id.
- Provides queries: `getCellAt(x, y)`, `getAllCells()`, `getCellsByType(type)`.
- Updated ONLY by Controllers during onLoad/onDestroy.

### Controller (per-entity state machine)
- One Controller per entity type (CellController, BoardController).
- Controller subscribes to events ONCE in onLoad, unsubscribes in onDestroy.
- Controller delegates to Processors for logic, keeps only state.
- Controller registers/unregisters itself in Context.

### Observer (EventBus)
- Typed events with payload interfaces. No loose string events.
- Events: `CellDragStart`, `CellDragEnd`, `SwapRequested`, `SwapCompleted`,
  `MatchFound`, `CellsRemoved`, `CellsSettled`.
- Subscribers receive typed payloads.
- Unsubscribe in onDestroy. EventBus tracks subscriptions and warns on leaks
  in dev mode.

### Object Pool (MANDATORY for frequent create/destroy)
- Pool per prefab type. Pre-warm with initial capacity.
- `get()` resets entity state, `release()` returns to pool.
- Pooled entities register with Context on get, unregister on release.

## Constraints (CRITICAL)

### NEVER:
- Put logic in Components (they are data-only).
- Use `find()`, `findComponents()`, or any O(n) scene traversal in update.
- Create/destroy nodes via `instantiate`/`destroy` directly. Use Pool.
- Let Processors hold state. They must be stateless.
- Start a tween on a node that might be claimed by another Processor.
  Use a `ClaimComponent` flag to prevent conflicts.
- Duplicate position data. `node.position` is the single source of truth.

### ALWAYS:
- Register entities in Context during onLoad.
- Unregister entities in onDestroy.
- Validate that a node exists before processing it.
- Use `input.off` in onDestroy for any global input listeners.
- Handle multi-touch via `event.getTouch().getID()` and maintain a
  `Map<touchId, activeEntity>`.

