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

const parseIds = (input: string) =>
  Schema.decodeUnknownEffect(Schema.Array(Schema.NumberFromString))(
    input
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0),
  ).pipe(
    Effect.mapError(
      (cause) =>
        new InputError({ message: 'Failed to parse puzzle input', cause }),
    ),
  );

const productOfThree = (ids: ReadonlyArray<number>, label: string) =>
  Effect.gen(function* () {
    const [first, second, third] = ids;
    if (first === undefined || second === undefined || third === undefined) {
      return yield* new InputError({
        message: 'The input must contain at least three distinct IDs',
        cause: label,
      });
    }

    const product = first * second * third;

    yield* Effect.log(`${label}: ${first}, ${second}, ${third}`);
    yield* Effect.log(`${label} product: ${product}`);

    return product;
  });

const main = Effect.gen(function* () {
  const input = yield* readInput;
  const ids = yield* parseIds(input);

  const counts = new Map<number, number>();
  for (const id of ids) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  const byFrequency = [...counts.entries()].sort(([, a], [, b]) => b - a);

  const mostCommon = byFrequency.slice(0, 3).map(([id]) => id);
  const leastCommon = byFrequency
    .slice(-3)
    .toReversed()
    .map(([id]) => id);

  const part1 = yield* productOfThree(mostCommon, 'Most common IDs');
  const part2 = yield* productOfThree(leastCommon, 'Least common IDs');

  return { part1, part2 };
});

const x = main.pipe(
  Effect.catch((error) => Effect.logError(error.message)),
  Effect.runPromise,
);
