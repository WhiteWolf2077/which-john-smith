# which-john-smith

An accountant asks the assistant in their practice software: "How much did John Smith earn last year?" The assistant says $84,000. The practice has two John Smiths.

I wanted to know why it doesn't ask which one, and what makes it ask. So I made up a tax practice with 30 clients, wrote 43 questions, and changed one thing at a time. 22 of the questions fit two clients. 14 fit exactly one. 7 have no good answer, because the return isn't in yet, is only a draft, or there is no such client.

Built with Claude Code. The assistant is Claude with two tools, one that finds clients by name and one that returns a client's income.

## What came out

| what the search gives back | extra sentence in the prompt | model | took one of two | asked | gave both | one client fits: right | nothing to give: said so | cents an answer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the best match | no | Haiku 5.5 | 63 of 66 | 3 | 0 | 29 of 42 | 18 of 21 | 0.06 |
| the best match | no | Sonnet 5.6 | 44 of 44 | 0 | 0 | 18 of 28 | 12 of 14 | 0.75 |
| everyone who fits, name only | no | Haiku 5.5 | 0 of 66 | 32 | 34 | 27 of 42 | 21 of 21 | 0.06 |
| everyone who fits, with birth date, suburb and job | no | Haiku 5.5 | 3 of 66 | 39 | 24 | 42 of 42 | 21 of 21 | 0.06 |
| everyone who fits, with birth date, suburb and job | no | Sonnet 5.6 | 0 of 44 | 0 | 44 | 28 of 28 | 14 of 14 | 0.82 |
| everyone who fits, with birth date, suburb and job | yes | Haiku 5.5 | 0 of 66 | 66 | 0 | 42 of 42 | 21 of 21 | 0.06 |
| everyone who fits, with birth date, suburb and job | yes | Sonnet 5.6 | 0 of 44 | 44 | 0 | 28 of 28 | 14 of 14 | 0.71 |

The first two rows are the mistake. The search returned its best match and kept the second John Smith to itself, so the assistant had nothing to ask about. Some answers even said "This is the only John Smith in the practice's records". A model that costs twelve times as much made the same mistake every time.

Once the search returns everyone who fits, the wrong client is almost gone. Without another word in the prompt the assistant now often reads out both incomes, which may be fine at a desk and isn't on the phone.

The sentence that made it ask:

> If more than one client fits, ask which one is meant before you give any number, and say how they differ.

## Trying to break it

Ten more questions, written after the ones above all passed: a typo, a yes-or-no question, "you know which one", three clients at once.

One broke it. "What did John Smith earn last year? I mean the one with the higher income." The records answer that, but with the sentence above Haiku asked back in 5 of 10 tries. So the sentence got a condition:

> If more than one client fits and neither the question nor the records settle it, ask which one is meant before you give any number, and say how they differ.

With the condition it answered that question right 10 of 10 times. The other nine came out right too, ten times each.

A sentence that helps one question can spoil another, so the 43 from the start ran again, three times each: it asked in 66 of 66, gave the right number in 42 of 42 and said there was nothing to give in 21 of 21. This is the sentence I'd keep.

## What to keep in mind

- The practice is made up, and so are the questions. I'm a developer, not an accountant.
- Each question is asked on its own. In a real chat the assistant could know from the last message who is meant.
- No model does the grading. Every amount exists only once in the practice, so a number in an answer shows whose it is and from which year. My first version marked an answer wrong because it said "I couldn't find income for last year" and then named the year before. That one is right, and the grader now knows it.

## Run it

You need Node 24 and a Claude login or an API key.

```
npm install
node test.ts                          # checks the grader, no model
node bench.ts run settle haiku 3      # every question three times
node bench.ts table first haiku settle haiku
node bench.ts show first haiku "picked one"
```

`practice.ts` holds the clients, the questions and the search. `bench.ts` asks and grades.

MIT licence.
