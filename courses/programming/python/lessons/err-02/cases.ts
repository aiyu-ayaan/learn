// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "No error (try -> else -> finally)",
    code: `try:
    n = int("42")
except ValueError:
    print("except")
else:
    print("else:", n)
finally:
    print("finally")`,
    result: "else: 42\nfinally",
    say: "try succeeded, so except is skipped, else runs, and then finally runs.",
  },
  {
    name: "Caught error (try -> except -> finally)",
    code: `try:
    n = int("bad")
except ValueError:
    print("except")
else:
    print("else:", n)
finally:
    print("finally")`,
    result: "except\nfinally",
    say: "try raised ValueError, so except catches it, else is skipped, and finally still runs.",
  },
  {
    name: "Uncaught error (try -> finally -> unwind)",
    code: `try:
    try:
        n = 1 / 0
    except ValueError:
        print("except")
    else:
        print("else")
    finally:
        print("finally")
except ZeroDivisionError as e:
    print("outer:", type(e).__name__)`,
    result: "finally\nouter: ZeroDivisionError",
    say: "ZeroDivisionError is not caught here, so finally runs before the error unwinds to the outer try.",
  },
  {
    name: "return inside try",
    code: `def with_return(raw):
    try:
        return int(raw)
    except ValueError:
        return -1
    finally:
        print("cleanup ran")

print("got:", with_return("7"))`,
    result: "cleanup ran\ngot: 7",
    say: "finally runs before the function actually hands 7 back to the caller.",
  },
];
