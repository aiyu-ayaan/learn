// Results from real runs with go1.22.2 linux/amd64.
import { step, trace, value } from '../../../rust/memory.ts';

const caveat = 'The trace uses a small file struct on the heap so the program runs without touching disk. Real os.File values follow the same rule.';

const fileAlloc = (id: string, name: string, closed: boolean) => ({
  id,
  state: 'live' as const,
  cells: [
    { name: 'name', bytes: 8, text: `"${name}"` },
    { name: 'closed', bytes: 1, text: String(closed) },
  ],
});

const filePtr = (name: string, id: string) =>
  value(name, '*file', [{ bytes: 8, to: { alloc: id }, via: 'shared' }]);

const errVal = (name: string, text: string) =>
  value(name, 'error', [{ bytes: 16, text }]);

export const traces = [
  trace('Check the close error', `type file struct {
	name   string
	closed bool
}

func (f *file) close() error {
	f.closed = true
	if f.name == "bad" {
		return fmt.Errorf("flush failed")
	}
	return nil
}

func writeSafe(name string) (err error) {
	f := &file{name: name}
	defer func() {
		cerr := f.close()
		if err == nil {
			err = cerr
		}
	}()
	if name == "empty" {
		return fmt.Errorf("nothing to write")
	}
	return nil
}

func main() {
	fmt.Println("empty:", writeSafe("empty"))
	fmt.Println("bad:", writeSafe("bad"))
}`, [
    step(29, { main: [], writeSafe: [errVal('err', 'nil')] }, [], 'main calls writeSafe("empty"). Named return err starts as nil.'),
    step(15, { main: [], writeSafe: [errVal('err', 'nil'), filePtr('f', 'F1')] }, [fileAlloc('F1', 'empty', false)], 'writeSafe opens F1.'),
    step(16, { main: [], writeSafe: [errVal('err', 'nil'), filePtr('f', 'F1'), value('defer', 'deferred', [{ bytes: 8, text: 'close()' }])] }, [fileAlloc('F1', 'empty', false)], 'defer registers the cleanup closure before any early return.'),
    step(23, { main: [], writeSafe: [errVal('err', '"nothing to write"'), filePtr('f', 'F1'), value('defer', 'deferred', [{ bytes: 8, text: 'close()' }])] }, [fileAlloc('F1', 'empty', false)], 'name is "empty", so return sets err to "nothing to write", then runs the defer.'),
    step(18, { main: [], writeSafe: [errVal('err', '"nothing to write"'), filePtr('f', 'F1'), errVal('cerr', 'nil')] }, [fileAlloc('F1', 'empty', true)], 'f.close() marks F1 closed and returns nil. err is already non-nil, so it stays "nothing to write".'),
    step(30, { main: [], writeSafe: [errVal('err', 'nil'), filePtr('f', 'F2')] }, [fileAlloc('F1', 'empty', true), fileAlloc('F2', 'bad', false)], 'Next, writeSafe("bad") opens F2 and registers the same defer.'),
    step(25, { main: [], writeSafe: [errVal('err', 'nil'), filePtr('f', 'F2'), value('defer', 'deferred', [{ bytes: 8, text: 'close()' }])] }, [fileAlloc('F1', 'empty', true), fileAlloc('F2', 'bad', false)], 'writeSafe("bad") reaches return nil with err still nil.'),
    step(19, { main: [], writeSafe: [errVal('err', '"flush failed"'), filePtr('f', 'F2'), errVal('cerr', '"flush failed"')] }, [fileAlloc('F1', 'empty', true), fileAlloc('F2', 'bad', true)], 'f.close() fails with "flush failed". Because err was nil, the defer saves cerr into err.'),
    step(30, { main: [] }, [fileAlloc('F1', 'empty', true), fileAlloc('F2', 'bad', true)], 'Both files were closed, and the flush error was not lost.', 'empty: nothing to write\nbad: flush failed'),
  ], caveat),
  trace('Forgetting defer leaks on early return', `type file struct{ closed bool }

func (f *file) close() error {
	f.closed = true
	return nil
}

func write(f *file, empty bool) error {
	if empty {
		return fmt.Errorf("nothing to write")
	}
	return f.close()
}

func main() {
	f := &file{}
	err := write(f, true)
	fmt.Println("err:", err, "closed:", f.closed)
}`, [
    step(16, { main: [filePtr('f', 'F1')] }, [fileAlloc('F1', 'file', false)], 'main creates an open file F1.'),
    step(17, { main: [filePtr('f', 'F1')], write: [filePtr('f', 'F1')] }, [fileAlloc('F1', 'file', false)], 'main calls write(f, true).'),
    step(10, { main: [filePtr('f', 'F1')], write: [filePtr('f', 'F1')] }, [fileAlloc('F1', 'file', false)], 'empty is true, so write returns early before reaching f.close().'),
    step(18, { main: [filePtr('f', 'F1'), errVal('err', '"nothing to write"')] }, [fileAlloc('F1', 'file', false)], 'F1 is still open: closed is false.', 'err: nothing to write closed: false'),
  ], caveat),
];
