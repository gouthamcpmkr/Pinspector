const fs = require("fs");
const path = require("path");

// Paths
const dataDir = path.join(__dirname, "data");
const rootDir = path.join(__dirname, "output");
const outputFile = path.join(rootDir, "scripts/search-index.json");

// Read all JSON files
const files = fs
    .readdirSync(dataDir)
    .filter(file => file.toLowerCase().endsWith(".json"));

const searchIndex = [];

for (const file of files) {
    const filePath = path.join(dataDir, file);

    try {
        const component = JSON.parse(
            fs.readFileSync(filePath, "utf8")
        );

        // Validate required fields
        if (!component.id || !component.name || !component.category) {
            console.warn(
                `Skipping ${file}: missing id, name, or category`
            );
            continue;
        }

        // Convert category to component directory format
        const categoryPath = component.category
            .toLowerCase()
            .replaceAll(" ", "");

        // Create HTML URL
        const url =
            `/components/${categoryPath}/${component.id}.html`;

        searchIndex.push({
            id: component.id,
            name: component.name,
            category: component.category,
            aliases: component.aliases || [],
            summary: component.summary || "",
            related: component.related || [],
            url
        });

    } catch (error) {
        console.error(`Error reading ${file}:`, error.message);
    }
}

// Sort alphabetically
searchIndex.sort((a, b) =>
    a.name.localeCompare(b.name)
);

// Write search index
fs.writeFileSync(
    outputFile,
    JSON.stringify(searchIndex, null, 2),
    "utf8"
);

console.log(
    `Search index generated: ${searchIndex.length} components`
);