# How LLMs work outline

20 lessons in 6 sections. Each ID is permanent: progress is stored against it, so a lesson can be renamed or moved but its ID never changes or gets reused.

Visual codes: D drawing, T trace, S simulator, C HyperFrames clip, none.

The course is planned and not yet written. The site shows it as "Coming soon" until its first lesson exists. Each row follows a page in the sources of `course.yaml`. Commands and features change often: check each one against its page, and run it, before you write the lesson.

## 0. Text in, text out

A model never sees letters. It sees numbered pieces of text.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `tok-01` | Tokens | Text becomes a list of numbers | T |
| `tok-02` | The vocabulary | How pieces are chosen | S |
| `tok-03` | Counting tokens | Why the count matters | none |

## 1. Embeddings

Each token becomes a list of numbers that carries meaning.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `emb-01` | Embeddings | A token becomes a vector | T |
| `emb-02` | Similarity | Comparing two vectors | S |
| `emb-03` | Search with embeddings | Finding the closest text | none |

## 2. Inside the model

Layers that let every token look at the others.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `arch-01` | Next-token prediction | One guess at a time | S |
| `arch-02` | Attention | Which earlier tokens matter now | T |
| `arch-03` | Layers | Attention and feed-forward, stacked | D |
| `arch-04` | The context window in memory | The KV cache | T |

## 3. Generation

From scores to one chosen token.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `gen-01` | Logits and softmax | Scores become probabilities | T |
| `gen-02` | Temperature | Sharper or flatter choices | S |
| `gen-03` | Top-k and top-p | Cutting off unlikely tokens | S |
| `gen-04` | Stopping | Stop tokens and length limits | none |

## 4. Training

Where the numbers come from.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `trn-01` | Pretraining | Predicting text at scale | D |
| `trn-02` | Fine-tuning | Teaching a task | none |
| `trn-03` | Learning from feedback | Human feedback and constitutional AI | D |

## 5. Limits

What a model cannot know, and how that shows.

| ID | Lesson | Covers | Visual |
| --- | --- | --- | --- |
| `lim-01` | Made-up answers | Why fluent text can be false | none |
| `lim-02` | The knowledge cutoff | What the model has not seen | none |
| `lim-03` | Project: a tiny language model | A bigram model in Python | none |
