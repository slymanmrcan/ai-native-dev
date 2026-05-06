# Express API Checklist

Use this reference when an Express API change touches route behavior, validation, auth, or error handling.

## Route Changes

- Keep route handlers thin; delegate business logic to the existing service layer if the project has one.
- Preserve middleware order.
- Avoid changing response shape unless the task explicitly requires it.

## Validation

- Validate request params, query, and body at the boundary.
- Use the project's existing validation library or helper.
- Add negative tests for invalid input.

## Error Handling

- Preserve existing error response format.
- Avoid leaking stack traces or internal error messages.
- Confirm async errors flow through the project's standard error middleware.

## Tests

- Prefer behavior tests over implementation-detail assertions.
- Add regression tests for bug fixes.
- Include auth/permission cases when route access changes.

