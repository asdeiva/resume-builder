# Resume Builder

A vanilla HTML/CSS/JS resume builder with live preview, dynamic sections, and PDF export.

## Features

- **Live preview** — edits update instantly in an A4/Letter-sized preview
- **All sections editable** — personal info, summary, experience, education, skills, projects, certifications, languages
- **Unlimited custom sections** — add Volunteer Work, Awards, Publications, etc.; each gets its own resume heading, with bullet or paragraph layout
- **Reorder sections** — move Summary, Experience, Skills, custom blocks, etc. to any position on the resume (Personal info always stays first)
- **Dynamic lists** — add, remove, and reorder items in every section
- **Section visibility** — show/hide any section on the resume
- **12 templates** — Classic, Modern, Minimal, Compact, Professional, Executive, Academic, Timeline, Creative, Technical, Elegant, Bold
- **Alignment** — consistent two-column grid for dates and content
- **localStorage Save / Load** — manual buttons to write and read your resume in the browser
- **Autosave** — every edit also saves automatically (~300ms); refresh keeps your data
- **Export / Import file** — backup or move resume as a `.json` file
- **Reset** · **Clear** — blank resume or wipe browser storage
- **PDF** — Print or download PDF

## How to run

### Option 1: Open directly

Open `index.html` in Chrome or Edge (recommended for PDF download).

### Option 2: Local server

```bash
cd resume-builder
python3 -m http.server 8080
```

Then visit http://localhost:8080

## Usage

1. Edit fields in the left panel — the preview on the right updates automatically.
2. Use **↑ / ↓** on any section card (or in **Section order on resume**) to change where it appears on the PDF.
3. Use **↑ / ↓** inside a section to reorder jobs, education entries, etc.
4. Toggle **Show** on a section card to hide it from the resume.
5. Use **Quick add** or **+ Add Custom Section** at the bottom for extra blocks — place them anywhere via section reorder.
6. Pick a **Template** (12 styles in grouped dropdown) and **Page** size from the toolbar.
7. **Print** — opens the browser print dialog (choose “Save as PDF”).
8. **Download PDF** — generates a PDF file directly.

## Privacy & storage

All resume data is stored in your browser’s **localStorage** only (key: `resume-builder-state`). Nothing is sent to a server.

| Action | What it does |
|--------|----------------|
| **Save name + Save** | Saves under that name in `localStorage` (same name overwrites) |
| **Load** | Loads the selected named resume (no popup) |
| **Delete** | Removes the selected named save |
| **Edit fields** | Auto-saves to localStorage after each change (~300ms) |
| **Refresh page** | Loads from localStorage automatically |
| **Export** | Downloads a `.json` backup file |
| **Import** | Loads a `.json` file (also saves to localStorage) |
| **Reset** | Blank template (saved locally) |
| **Clear** | Deletes localStorage and starts blank |
| **Sample** | Demo content |

If save fails (private mode / storage full), the status bar shows **Save failed**.

## Browser support

- Best experience: **Chrome** or **Edge** (PDF download)
- Print to PDF works in Firefox and Safari
- Download PDF requires html2pdf.js (loaded from CDN)

## Project structure

```
resume-builder/
  index.html
  css/          # Styles (layout, editor, resume, templates, print)
  js/
    templates-config.js  # Template list & class helpers
    state.js    # Data model & sample data
    storage.js  # localStorage Save / Load / autosave
    file-io.js  # Export / Import .json files
    render.js   # Preview rendering
    editor.js   # Form UI
    export.js   # Print & PDF
    app.js      # Initialization
```
