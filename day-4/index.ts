import fs from 'node:fs';
import { Effect, Schema } from 'effect';

const filepath = new URL('day4.txt', import.meta.url);

class InputError extends Schema.TaggedError<InputError>()('InputError', {
  message: Schema.String,
  cause: Schema.Unknown,
}) {}

const readInput: Effect.Effect<string, InputError> = Effect.tryPromise({
  try: () => fs.promises.readFile(filepath, 'utf8'),
  catch: (cause) =>
    new InputError({ message: 'Failed to read puzzle input', cause }),
});

const checkSequence = function (sequence: string) {
  const sequenceArray = sequence.split('');
  for (let i = 1; i <= sequenceArray.length; i++) {
    const subSequence = sequenceArray.slice(0, i);
    let result = true;

    for (let j = i; j < sequenceArray.length; j++) {
      const color = sequenceArray[j];
      const position = j % i;

      if (color === '?') continue;
      if (subSequence[position] === '?') subSequence[position] = color;
      if (subSequence[position] !== color) {
        result = false;
        break;
      }
    }
    if (result) return i;
  }

  return sequenceArray.length;
};

const minSequencesLenght = function* (sequences: string[]) {
  for (const sequence of sequences) {
    yield checkSequence(sequence);
  }
};

const main = Effect.gen(function* () {
  const input = (yield* readInput).split('\n');
  const oneLineInput = (yield* readInput).replaceAll('\n', '');

  const minLengths = [...minSequencesLenght(input)];
  const minLength = checkSequence(oneLineInput);
  console.log('🚀 ~ minLength:', minLength);
  return minLengths.reduce((a, b) => a + b, 0);
});

const x = main.pipe(
  Effect.tap((minLengthsSum) =>
    Effect.logInfo(`minLengthsSum: ${minLengthsSum}`),
  ),
  Effect.catch((error) => Effect.logError(error.message)),
  Effect.runPromise,
);
