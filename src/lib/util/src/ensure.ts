export function ensure(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`Invalid action JSON: ${msg}`);
  }
}
