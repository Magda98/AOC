import fs from 'node:fs';
import { Effect, Schema } from 'effect';

const filepath = new URL('day2.txt', import.meta.url);

class InputError extends Schema.TaggedError<InputError>()('InputError', {
  message: Schema.String,
  cause: Schema.Unknown,
}) {}

const readInput: Effect.Effect<string, InputError> = Effect.tryPromise({
  try: () => fs.promises.readFile(filepath, 'utf8'),
  catch: (cause) =>
    new InputError({ message: 'Failed to read puzzle input', cause }),
});

const distance = function* (
  waypoints: ReadonlyArray<string>,
  program: Array<string>,
) {
  let index = 0;

  while (program.length > 0) {
    const target = program.shift();
    const nextIndex = waypoints.indexOf(target!);

    if (nextIndex < index) {
      yield waypoints.length - index + nextIndex;
    } else if (nextIndex > index) {
      yield nextIndex - index;
    } else {
      yield waypoints.length;
    }

    index = nextIndex;
  }
};

const main = Effect.gen(function* () {
  const waypoints = 'roygbv'.split('');
  const input = (yield* readInput).split('');

  const sortIndex = ['r', 'v', 'b', 'g', 'y', 'o'];
  const sortedInput = [...input].sort(
    (a, b) => sortIndex.indexOf(a) - sortIndex.indexOf(b),
  );
  console.log('🚀 ~ sortedInput:', sortedInput);

  const totalDistance = [...distance(waypoints, input)].reduce(
    (sum, d) => sum + d,
    0,
  );

  const maxTotalDistance = [...distance(waypoints, sortedInput)].reduce(
    (sum, d) => sum + d,
    0,
  );

  return { totalDistance, maxTotalDistance };
});

const x = main.pipe(
  Effect.tap(({ totalDistance, maxTotalDistance }) =>
    Effect.logInfo(
      `Total distance: ${totalDistance}, Max total distance: ${maxTotalDistance}`,
    ),
  ),
  Effect.catch((error) => Effect.logError(error.message)),
  Effect.runPromise,
);
