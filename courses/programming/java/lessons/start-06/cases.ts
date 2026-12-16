// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'print vs println',
    code: 'System.out.print("A");\nSystem.out.print("B");\nSystem.out.println("C");',
    mark: ['print', 'println'],
    title: 'Stay on the line or move to the next',
    result: 'ABC',
    say: 'print keeps the cursor on the same line. println adds a line break after its text.',
  },
  {
    name: 'printf',
    code: 'System.out.printf("%s: %d items, $%.2f%n", "Tea", 3, 4.5);',
    mark: ['%s', '%d', '%.2f', '%n'],
    title: 'Placeholders in printf',
    result: 'Tea: 3 items, $4.50',
    say: '%s is a string, %d is a whole number, %.2f rounds a floating-point number to 2 decimals, and %n is a portable newline.',
  },
  {
    name: 'formatted',
    code: 'String line = "%s: %d items, $%.2f".formatted("Tea", 3, 4.5);\nSystem.out.println(line);',
    mark: ['.formatted("Tea", 3, 4.5)'],
    title: 'Build a formatted String',
    result: 'Tea: 3 items, $4.50',
    say: 'formatted uses the same placeholders as printf, and returns a String instead of printing right away.',
  },
  {
    name: 'width',
    code: 'System.out.printf("%-6s %4d%n", "Tea", 3);\nSystem.out.printf("%-6s %4d%n", "Coffee", 12);',
    mark: ['%-6s', '%4d'],
    title: 'Columns with width and alignment',
    result: 'Tea       3\nCoffee   12',
    say: '%-6s pads text on the right to 6 characters. %4d pads a number on the left to 4 characters.',
  },
  {
    name: 'text block',
    code: 'String block = """\n        line 1\n            indented\n        line 3\n        """;\nSystem.out.print(block);',
    mark: ['"""'],
    title: 'Multi-line text blocks',
    result: 'line 1\n    indented\nline 3',
    say: 'A text block starts with """ followed by a newline. Java strips the common leading spaces shared with the closing """.',
  },
  {
    name: 'wrong type',
    code: 'System.out.printf("%d%n", "three");',
    mark: ['%d', '"three"'],
    title: 'Mismatched placeholder',
    result: 'Exception in thread "main" java.util.IllegalFormatConversionException: d != java.lang.String',
    say: '%d expects a whole number. Passing a String compiles, then throws IllegalFormatConversionException at run time.',
  },
];
