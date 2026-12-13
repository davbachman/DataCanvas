# HW10 · Regular expressions — boundaries and captures

Use boundaries and capture groups to distinguish the text you need from its surrounding context.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW10/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/REGEX.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Use the corresponding `input_` table for each recipe. Return `case_id` and `result` for every row, leaving unmatched results missing. DataCanvas uses RE2. Use captures and explicit alternatives in place of lookaround and pattern backreferences.

## Required outputs

### 1. Recipe `ZipCode` · 12.86 points

Extract the final ZIP, excluding its optional +4 suffix. Do not mistake a five-digit street number for the ZIP.

**Keep these columns**

`case_id`, `result`

### 2. Recipe `State` · 12.86 points

Extract a two-letter state abbreviation only when it stands alone.

**Keep these columns**

`case_id`, `result`

### 3. Recipe `AreaCode` · 12.86 points

Extract just the three-digit area code from the phone number, ignoring earlier numbers.

**Keep these columns**

`case_id`, `result`

### 4. Recipe `Domain` · 12.86 points

Extract the label between @ and the first following dot.

**Keep these columns**

`case_id`, `result`

### 5. Recipe `Firstgword` · 12.86 points

Extract the first word containing lowercase g.

**Keep these columns**

`case_id`, `result`

### 6. Recipe `BeginEnd` · 12.86 points

Extract the first lowercase ASCII word of at least two letters that starts and ends with the same letter. Use explicit alternatives. RE2 does not support backreferences.

**Keep these columns**

`case_id`, `result`

### 7. Recipe `EmphWord` · 12.84 points

Extract a word enclosed by a matching pair of `*`, `+`, `$`, `%`, or `#`. Each supplied string contains at most one valid emphasized word. Extract each delimiter family into a temporary column, coalesce the five results, and keep case_id and result. A mismatched pair must not match.

**Keep these columns**

`case_id`, `result`

## Concept checks · 10 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. How do you extract a domain while retaining @ and . as context in RE2?
2. Which features are unavailable inside RE2 patterns?
3. Should `*word+` count as a valid emphasized word for this assignment?
4. Why is the BeginEnd adaptation explicit about lowercase ASCII and word length?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW10/autograder.zip)
