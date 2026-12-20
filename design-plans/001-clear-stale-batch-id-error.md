# Clear the stale Batch ID error as soon as the field is edited

Written against: not a git repository (no commit available)
Status: Applied (see "Outcome")

## Evidence chain

- Surface: `/admin/new` and `/admin/batches/[id]/edit`, `BatchForm` in the error state after a duplicate Batch ID submit.
- Problem: after the server rejects a duplicate Batch ID, the red error under Batch ID ("This Batch ID is already in use. Use a different one.") and the form banner stay visible while the input already holds a different, unused ID. The screen contradicts itself until the next submit.
- Design evidence: direct contradiction inside one rendered state; `DESIGN.md` brand voice ("Plain, specific, quiet", "honest error messages" for staff).
- Owner: `components/admin/batch-form.tsx` (`BatchForm`, `state: BatchFormState`, the `batchId` `<input>`).
- Scope and affected surfaces: `/admin/new`, `/admin/batches/[id]/edit`. Nothing else reads `BatchFormState`.
- Uncertainty: none. `createBatchAction` and `updateBatchAction` return either `fieldErrors` or `formError`, so clearing `batchId` from `fieldErrors` when it is the last error can reset the state to `idle`.

## Design decision

The Batch ID input is uncontrolled (`defaultValue`), so the server error is the only thing that marks it invalid. Add an `onChange` handler that removes `fieldErrors.batchId` from the client state and drops `formError` when no field errors remain. Other field errors stay, because editing Batch ID does not fix them.

## Reuse

- Existing `setState` + `BatchFormState` in `components/admin/batch-form.tsx`.
- Existing `errors = state.fieldErrors ?? {}` drives the banner (`hasFieldErrors`) and each field's `aria-invalid` / `aria-describedby`.
- Exemplar: `fileError` is already cleared in `selectFile` when a new file is chosen (same pattern: clearing a stale error when the input that caused it changes).

## Changes

1. `components/admin/batch-form.tsx`
   - Change: add inside `BatchForm`, before `hasFieldErrors`:

     ```tsx
     function clearBatchIdError() {
       setState((prev) => {
         if (prev.status !== "error" || !prev.fieldErrors?.batchId) return prev;
         const { batchId: _cleared, ...rest } = prev.fieldErrors;
         return Object.keys(rest).length > 0
           ? { status: "error", fieldErrors: rest, formError: prev.formError }
           : { status: "idle" };
       });
     }
     ```

     and pass `onChange={clearBatchIdError}` to the `id="batchId"` input.
   - Preserve: uncontrolled input behaviour (typed value is never reset), server-side validation, `aria-invalid` / `#batchId-error` wiring while the error is present.
   - Verify: submitting a duplicate Batch ID shows the error; typing one character clears the error and the banner; a mixed-error submit keeps the other field errors after editing Batch ID.

## Scope

- Inherit: the edit form (`mode="edit"`) uses the same component and gets the fix automatically.
- Verify: `/admin/new` and `/admin/batches/[id]/edit` with (a) duplicate Batch ID only, (b) duplicate Batch ID + empty SKU, (c) fixing the ID and resubmitting.
- Exclude: SKU / origin / date error clearing (those errors describe the submitted value and are fixed by resubmitting); any server action changes.

## Validation

- Product: staff can correct a duplicate Batch ID and see the form acknowledge the correction immediately.
- Interface: 360 and 1280 px; keyboard typing; screen-reader attributes disappear together with the message.
- System: single component change; no new primitives or state.
- Repository: `npm run build` → compiles and type-checks; `npm run check` → 20 checks pass; browser run of the duplicate flow.

## Stop conditions

- Stop if `BatchFormState` gains a second consumer that relies on `batchId` errors persisting after edits.

## Design documentation

- None required; error-clearing behaviour is standard form behaviour, not a design-language change.

## Outcome

Applied as specified. Verified in the QA browser run: after the duplicate error, once the Batch ID is replaced with an unused one, the Batch ID error and the banner are gone before the next submit.
