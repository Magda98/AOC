import fs from 'node:fs';
import { Effect, Schema } from 'effect';

const filepath = new URL('day1.txt', import.meta.url);

class InputError extends Schema.TaggedError<InputError>()('InputError', {
  message: Schema.String,
  cause: Schema.Unknown,
}) {}

const readInput: Effect.Effect<string, InputError> = Effect.tryPromise({
  try: () => fs.promises.readFile(filepath, 'utf8'),
  catch: (cause) =>
    new InputError({ message: 'Failed to read puzzle input', cause }),
});

const main = Effect.gen(function* () {});
