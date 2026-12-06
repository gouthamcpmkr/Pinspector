# Pinspector

A component reference library with pinout diagrams, pin functions, specifications, and datasheet links for electronic components.

[![Live Website](https://img.shields.io/badge/LIVE_WEBSITE-Visit_Pinspector-2ea44f?style=for-the-badge)](https://pinspector.com)
[![Source Code](https://img.shields.io/badge/SOURCE_CODE-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/gouthamcpmkr/Pinspector)

---

## Overview

Pinspector is a reference website for finding pinouts and important specifications of electronic components without having to search through lengthy datasheets.

It brings together pin diagrams, pin functions, technical specifications, descriptions, and useful reference links in one place.

The project uses individual JSON files to store component information. Node.js scripts read these files and generate the website pages and search index.

## Features

- **Component pinouts** – Pin numbers, names, and their functions.
- **Quick specifications** – Important technical details in an easy-to-read format.
- **Component search** – Find components by name and aliases.
- **Categories** – Browse components by type.
- **Reference links** – Links to datasheets and manufacturer resources.
- **Related components** – Find other components with similar uses.

## Project Structure

```text
pinspector/
│
├── data/                  # Component JSON files
│
├── output/                # Generated website files
│
├── generate.js            # Generates website pages
│
├── searchindex.js         # Generates the search index
│
└── README.md
```

### Important Files

| File / Directory | Purpose |
|---|---|
| `data/` | Stores component information in JSON format |
| `output/` | Contains generated website files |
| `generate.js` | Generates component pages, category pages, homepage, and sitemap |
| `searchindex.js` | Creates the search index used by the website |

## Adding a New Component

Each component should have its own JSON file inside the `data/` directory.

For example:

`data/your-component-id.json`

Follow the structure of existing component JSON files when creating a new entry.

A typical component entry contains:

```json
{
  "id": "your-component-id",
  "name": "Your Component Name",
  "category": "Sensors",
  "aliases": ["Alternative Name"],
  "package": "Component package type",
  "image": "/images/your-component.webp",
  "thumbnail": "/thumbnail/your-component.webp",
  "summary": "A short description of the component.",
  "specs": [
    {
      "label": "Operating voltage",
      "value": "3.3V - 5V"
    }
  ],
  "pins": [
    {
      "number": 1,
      "name": "VCC",
      "function": "Power supply"
    },
    {
      "number": 2,
      "name": "GND",
      "function": "Ground"
    }
  ],
  "links": [
    {
      "label": "Datasheet",
      "url": "https://example.com/datasheet.pdf"
    }
  ],
  "related": ["another-component-id"]
}
```

**Things to keep in mind:**

- Each component must have a unique `id`.
- Use the correct category for the component.
- Add alternative names to `aliases` when applicable.
- Make sure image paths point to the correct files.
- Include accurate pin numbers and functions.
- Use valid IDs for entries in `related`.
- Follow existing JSON entries for consistency.

## Generating Website Pages

After adding or updating component JSON files, run the following command from the project root:

```bash
node generate.js
```

This generates the website pages inside `output/`.

## Generating the Search Index

The search index is generated separately using `searchindex.js`.

Run:

```bash
node searchindex.js
```

The script reads the component JSON files from `data/`, extracts the required search information, sorts the entries alphabetically, and generates:

```text
output/scripts/search-index.json
```

The search index contains information such as component IDs, names, categories, aliases, summaries, related components, and page URLs.

**Note:** Make sure `output/scripts/` exists before running the script, as the current script does not create this directory automatically.

Whenever component data changes, regenerate both the website pages and the search index.

---

Maintained by [Goutham C P](https://github.com/gouthamcpmkr).
