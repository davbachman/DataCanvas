# HW11 · Build a clean faculty directory

Build a directory from fictional records whose fields appear in different orders. Preserve dots in usernames.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW11/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/REGEX.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

## Required outputs

### 1. Recipe `DirectoryRaw` · 45 points

Extract record_id, Name (Lastname, Firstname), Phone (original punctuation), Email, Office and College. Preserve dots in usernames, multiword buildings, variable-length room numbers, and multiword college names. Remove the word College from the College value.

**Keep these columns**

`record_id`, `Name`, `Phone`, `Email`, `Office`, `College`

### 2. Recipe `Directory` · 45 points

Normalize Name to Firstname Lastname and Phone to XXX-XXX-XXXX. Add username and domain (the label between @ and the first dot) while preserving the other columns. Use capture groups to rearrange the text in the replacement.

**Keep these columns**

`record_id`, `Name`, `Phone`, `Email`, `Office`, `College`, `username`, `domain`

## Concept checks · 10 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. Why is extracting office from a fixed line number unreliable?
2. What is the correct username for `lee.park@example.org`?
3. In a replacement, what does `\2 \1` mean?
4. How should these fictional faculty records be presented?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW11/autograder.zip)
