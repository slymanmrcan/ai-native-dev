export function redactLlmInput(input: string): string {
  return input
    .replace(/\b[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}\b/g, "[REDACTED_EMAIL]")
    .replace(/\b(?:sk|pk|ghp|gho|xoxb|xoxp)-[A-Za-z0-9_-]{6,}\b/g, "[REDACTED_SECRET]");
}

