# Quick Notes CLI (`quick-notes-cli-js`)

A lightweight, zero-dependency **Node.js + JavaScript** command-line application for saving, tagging, searching, and managing quick notes in local JSON storage.

## Features

- **Add Notes with Tags:** Save notes with optional category tags (defaults to `general`)
- **List & Search:** View all saved notes or search case-insensitively by keyword or tag
- **Delete by ID:** Cleanly remove completed or outdated notes
- **Zero Dependencies:** Built purely with Node.js built-in modules (`node:fs`, `node:path`, `node:test`)
- **Persistent JSON Storage:** Automatically creates and updates `notes.json`

## Project Structure

```text
quick-notes-cli-js/
├── src/
│   ├── cli.js          # CLI command parser & output formatter
│   └── store.js        # JSON file persistence & note CRUD helpers
├── tests/
│   └── store.test.js   # Unit tests using Node.js built-in test runner
├── package.json
└── README.md
```

## Usage

Requires **Node.js 18+**.

```bash
# Add a note
node src/cli.js add "Finish Java Swing report" college

# List all notes
node src/cli.js list

# Search notes by keyword or tag
node src/cli.js search college

# Show note counts per tag
node src/cli.js stats

# Delete a note by ID
node src/cli.js delete 1234561
```

## Running Tests

```bash
npm test
```
