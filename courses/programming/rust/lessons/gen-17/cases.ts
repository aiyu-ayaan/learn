// Results from real runs with rustc 1.100.1. Errors are cut to their first lines.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'In order', code: 'let post = Post::new("hello")   // Post<Draft>\n    .review()                   // Post<Reviewed>\n    .publish();                 // Post<Published>\nprintln!("{}", post.text());', mark: ['.review()', '.publish()'], title: 'Draft, Reviewed, Published', result: 'hello', say: 'Each method takes the post and returns it with a new type. Only Post<Published> has text.' },
  { name: 'Skip the review', code: 'let post = Post::new("hello")   // Post<Draft>\n    .publish();', mark: ['.publish()'], title: 'Does not compile', result: 'error[E0599]: no method named `publish` found for struct\n`Post<Draft>` in the current scope\n   = note: the method was found for `Post<Reviewed>`', say: 'publish only exists in impl Post<Reviewed>. A draft has no such method, so the mistake is caught before the program runs.' },
  { name: 'Use the old state', code: 'let draft = Post::new("hello");\nlet reviewed = draft.review();\nprintln!("{}", draft.text);', mark: ['draft.text'], title: 'Does not compile', result: 'error[E0382]: borrow of moved value: `draft`', say: 'review takes self, so the draft is moved into the reviewed post. You cannot keep using a state you have left.' },
  { name: 'Size', code: 'size_of::<Post<Draft>>()\nsize_of::<String>()', title: 'The state costs nothing', result: '24 24', say: 'PhantomData<State> takes 0 bytes. The state exists only in the type, for the compiler.' },
];
