import { HTTPError } from "gruber";

export function tryInteger(input: string | number) {
  if (typeof input === "string") input = parseInt(input, 10);
  return typeof input === "number" && !Number.isNaN(input) ? input : null;
}

export function assertInteger(input: string | number) {
  const value = tryInteger(input);
  if (value === null) throw HTTPError.badRequest();
  return value;
}
