# HW09 · Regular expressions — extraction

Extract identifiers from fictional contact records while preserving punctuation and leading zeros.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW09/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/REGEX.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Each recipe uses its matching `input_` table. Use the regex preview and return `case_id` and `result` for every row. Leave unmatched results missing. Enter patterns directly, without Python quotes or prefixes.

## Required outputs

### 1. Recipe `HouseNumber` · 12.86 points

Extract the house number at the beginning.

**Keep these columns**

`case_id`, `result`

### 2. Recipe `ZipCode` · 12.86 points

Extract the only five-digit ZIP code. Preserve leading zeros.

**Keep these columns**

`case_id`, `result`

### 3. Recipe `State` · 12.86 points

Extract the two-letter state.

**Keep these columns**

`case_id`, `result`

### 4. Recipe `SSN` · 12.86 points

Extract the fictional identifier with the form 000-00-0000.

**Keep these columns**

`case_id`, `result`

### 5. Recipe `Phone` · 12.86 points

Extract the complete phone number in all three supplied formats. Preserve its original punctuation.

**Keep these columns**

`case_id`, `result`

### 6. Recipe `CapitalizedWord` · 12.86 points

Extract the first capitalized word. Exclude a lone capital initial.

**Keep these columns**

`case_id`, `result`

### 7. Recipe `Email` · 12.84 points

Extract an email address with a three-letter suffix.

**Keep these columns**

`case_id`, `result`

## Concept checks · 10 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. What does ^ mean in `^\d+`?
2. Why should a ZIP such as 02110 stay text?
3. In extraction, what does group 0 select?
4. How does DataCanvas represent an unmatched regex extraction?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW09/autograder.zip)
