# Agent Guide — better-permission

This file provides context for AI assistants working on this codebase.

## Project Overview

**better-permission** is a headless, pure TypeScript permission engine. Define actions with condition functions, inject context server-side via handlers, and extend with plugins (role, whitelist, ownership, audit, etc.).

- **Core**: Pure engine, addAction + condition fn, zero framework/ORM imports
- **Runtime support**: Node, Bun, Deno, Edge, workers
- **Architecture**: Clean Architecture — core defines interfaces, adapters and plugins implement them

## Tech Stack

| Tool | Purpose |
|------|---------|
| **Bun** | Runtime, package manager, tests |
| **TypeScript** | Strict mode, `moduleResolution: "bundler"` |
| **Biome** | Lint + format (no ESLint/Prettier) |
| **bun test** | Testing (not Vitest nor Jest) |
| **Changesets** | Version management and releases |
| **Bun Catalogs** | Shared dependency versions via `catalog:` |

## Repository Structure

```
packages/
├── core/           # @better-permission/core — engine, addAction, evaluate
├── types/          # @better-permission/types — PermissionContext, EvaluationResult
├── errors/         # @better-permission/errors — domain errors
├── handler-hono/   # @better-permission/handler-hono
├── handler-express/# @better-permission/handler-express
├── adapter-memory/ # In-memory for dev/E2E
├── adapter-drizzle/# Persistence (whitelist, audit)
├── plugin-role/    # addRole(action, role)
├── plugin-whitelist/# addWhitelist(action)
├── conformance/    # Adapter conformance tests
├── e2e/            # E2E tests (Express + Hono)
└── client/         # HTTP SDK
```

## Golden Rules

1. **Core purity**: `packages/core` must never import any framework, ORM, or Node-specific runtime. Only interfaces.
2. **Bun over Node**: Use `bun` for running, testing, installing. Use `bun test`, not Vitest.
3. **Biome over ESLint/Prettier**: Format and lint with Biome only.
4. **English**: All project documentation and user-facing text in English.
5. **No type suppression**: Never use `as any`, `@ts-ignore`, or `@ts-expect-error` unless absolutely required and justified.
6. **Workspace deps**: Use `workspace:*` for inter-package dependencies; use `catalog:` for shared versions.

## Reference

- **TESTS_POLICY.md**: Strict testing policy — `.spec.ts` colocation, edge cases, mocking
