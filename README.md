# Prompt Builder by SWC

A simple, offline, front end app that turns intent into structured prompts for text, image, or video AI tools.

## Features
- Tabs for text, image, and video prompt types
- Detailed questionnaire with audience, tone, output format, constraints, and examples
- Image extras style, aspect, camera, avoid
- Video extras duration, format, key shots, audio
- Keyword chips with quick add or remove
- Copy to clipboard and Download as .txt
- Export or import your settings as JSON
- Clean, glowing UI built with plain HTML, CSS, and vanilla JS

## Run locally
Just open `index.html` in a browser. No build steps.

## Deploy to GitHub Pages
1. Create a new repo on GitHub named `prompt-builder-by-swc`.
2. Commit these files and push.
3. In repo settings, enable Pages and set the branch to `main` with the root folder.
4. Your site will be available at the Pages URL.

## Folder structure
```
prompt-builder-by-swc/
  index.html
  style.css
  app.js
  README.md
```

## How it works
The form captures user intent and options. JavaScript assembles a final prompt string based on the active tab and selections. The template dropdown lets you force a specific assembler or use auto which matches the active tab.

Everything runs in browser memory. There is no tracking or analytics.

## Tool update

Show prompt character and word counts while editing and generating content.
