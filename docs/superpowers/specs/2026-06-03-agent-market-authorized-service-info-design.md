# Agent Market Authorized Service Info Design

## Background

The agent market publish dialog already supports `更新方式` and `可见范围`, but it does not collect the service metadata required for manually publishing a preset agent into YonClaw. The current default update mode is also `普通更新`, which no longer matches the desired publish policy.

## Goal

Adjust the preset agent publish flow so an administrator can manually publish a `待上架` agent by completing required service metadata when `授权可见` is selected.

## Scope

This change applies to the agent market publish flow, including:

- clicking `上架` on an agent market card
- clicking `保存并上架` from the preset agent edit page when it opens the market publish dialog

This change does not alter:

- the standalone `设置权限` flow on the config page
- the skill market publish flow
- non-market collaborator management behavior

## Interaction Design

### Update mode

- The publish dialog keeps the existing `普通更新` and `强制更新` options.
- The default selected value for agent market publish is changed to `强制更新`.
- If an agent card already has a saved update mode from a previous publish, that saved value should still be shown when reopening the dialog.

### Visibility and service info

- The dialog still defaults to `全员可见`.
- When `全员可见` is selected:
  - the service info area stays hidden
  - no service info validation is required
- When `授权可见` is selected:
  - a service info form appears in the same publish card
  - the existing access-scope picker remains visible below the publish card

### Required service info fields

The authorized-only form includes:

- `服务编码`: required text input
- `服务名称`: required text input
- `所属应用`: required single-select
- `适用身份范围`: required multi-select, defaulting to `普通员工`

## Data Behavior

- Service info is stored per agent market card so it can be restored when reopening the publish dialog.
- Published values should also be available in the agent market detail drawer for read-only review.
- Existing cards without saved service info should remain valid until the admin republishes with `授权可见`.

## Validation

When clicking `上架`:

- If `全员可见` is selected, keep the existing success path and skip service info checks.
- If `授权可见` is selected, block publish unless:
  - `服务编码` is filled
  - `服务名称` is filled
  - `所属应用` is selected
  - `适用身份范围` contains at least one item
  - the access-scope picker contains at least one selected scope item

## Verification Targets

1. Agent market publish opens with `强制更新` selected by default.
2. Switching to `授权可见` reveals the service info form.
3. `适用身份范围` defaults to `普通员工`.
4. Authorized publish cannot proceed while required service info is missing.
5. After completing service info and authorized scope, publish succeeds and the card becomes `已上架`.
6. Reopening the publish dialog restores the previously saved service info.
7. The agent detail drawer shows the saved service info after publish.
