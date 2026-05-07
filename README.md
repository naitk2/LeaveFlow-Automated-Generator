# LeaveFlow Automated Generator

LeaveFlow is a lightweight, responsive web application that converts school absence details into a polished leave application. It demonstrates ES6 template literals, string manipulation, validation, date calculation, conditional templates, and DOM updates in one practical project.

## Features

- Clean input form for student, parent, recipient, school, date, reason, tone, and extra details.
- Automatic data normalization, including whitespace cleanup, title-casing names, and uppercasing class sections.
- Inclusive leave-day calculation from start date to end date.
- Date validation that prevents an end date earlier than the start date.
- Reason-specific note injection for sick leave, urgent work, and family functions.
- Formal printed-letter and casual-message tone options.
- Live preview that updates as users type.
- Copy-to-clipboard and print/PDF actions.
- Print CSS that hides the form and outputs only the generated note.

## Getting Started

Open `index.html` directly in a browser, or serve the folder with a small static server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project Structure

```text
.
├── index.html   # Semantic form and preview layout
├── script.js    # Validation, normalization, templates, and interactions
├── styles.css   # Responsive app styling and print rules
└── README.md
```
