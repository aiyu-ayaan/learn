// Results from real runs with Node v26.9.0.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'try + await',
    title: 'await turns a rejection into a throw',
    code: "async function failLater() {\n  await Promise.resolve();\n  throw new Error('network down');\n}\n\ntry {\n  await failLater();\n} catch (err) {\n  console.log('1 caught:', err.message);\n}",
    mark: ['await failLater()'],
    result: '1 caught: network down',
    say: 'Awaiting a rejected promise throws inside the async function, so try/catch catches it.',
  },
  {
    name: 'Forgotten await',
    title: 'Returning without await skips catch',
    code: "async function broken() {\n  try {\n    return failLater();\n  } catch (err) {\n    console.log('caught:', err.message);\n  }\n}\nbroken();",
    mark: ['return failLater()'],
    result: 'Error: network down\n    at failLater (a07.mjs:4:9)',
    say: 'Returning the promise directly exits try before it rejects, leaving an unhandled rejection.',
  },
  {
    name: 'return await',
    title: 'return await keeps it inside try',
    code: "async function safe() {\n  try {\n    return await failLater();\n  } catch (err) {\n    return 'recovered: ' + err.message;\n  }\n}\nconsole.log('3:', await safe());",
    mark: ['return await'],
    result: '3: recovered: network down',
    say: 'Inside try/catch, return await waits for settlement before leaving the try block.',
  },
];
