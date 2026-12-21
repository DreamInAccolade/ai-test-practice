# Test plan: <feature name>

- Requirement: <source, ticket or text>
- Author: <who asked> with Claude Code, reviewed by: <name, date>
- Status: DRAFT (waiting for human review)

## Open questions

- <anything the requirement does not say>

## Acceptance criteria

| Id  | Criterion |
| --- | --------- |
| AC1 | ...       |

## Scenarios

### 1. <group, for example "Cancel a sent invoice">

**Seed:** `tests/e2e/seed.spec.ts`

#### 1.1 <scenario title: what the user gets>

- Priority: P1 | P2 | P3 (impact: high/medium/low, likelihood: high/medium/low)
- Level: API | UI | UI with API setup
- Type: positive | negative | boundary
- Covers: AC1
- Data: <what the test creates, with which factory>

**Steps:**

1. ...

**Expected:**

- ...

## Traceability

| Criterion | Scenarios |
| --------- | --------- |
| AC1       | 1.1, 1.2  |

## Out of scope

- <what this plan does not test, and why>
