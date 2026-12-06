const resultsContainer = document.getElementById("search-results-box");
const searchTitle = document.getElementById("search-results-heading");

// Get search query from URL
const params = new URLSearchParams(window.location.search);
const query = (params.get("q") || "").trim().toLowerCase();


// --------------------------------------------------
// SEARCH SCORE
// --------------------------------------------------

function getScore(component, query) {

    const name = component.name.toLowerCase();

    const aliases = (component.aliases || [])
        .map(alias => alias.toLowerCase());

    const category = component.category.toLowerCase();

    const summary = (component.summary || "").toLowerCase();

    const related = (component.related || [])
        .map(item => item.toLowerCase());


    let score = 0;


    // ==============================================
    // NAME
    // ==============================================

    // Exact name
    if (name === query) {
        score += 10000;
    }

    // Name starts with query
    if (name.startsWith(query)) {
        score += 5000;
    }

    // Query occurs somewhere in name
    const namePosition = name.indexOf(query);

    if (namePosition !== -1) {

        // Earlier occurrence gets higher score
        score += 3000 - (namePosition * 100);
    }


    // ==============================================
    // ALIASES
    // ==============================================

    for (const alias of aliases) {

        // Exact alias
        if (alias === query) {
            score += 4000;
        }

        // Alias starts with query
        else if (alias.startsWith(query)) {
            score += 2500;
        }

        // Query occurs inside alias
        else if (alias.includes(query)) {
            score += 1000;
        }
    }


    // ==============================================
    // CATEGORY
    // ==============================================

    if (category === query) {
        score += 1500;
    }

    else if (category.startsWith(query)) {
        score += 800;
    }

    else if (category.includes(query)) {
        score += 400;
    }


    // ==============================================
    // RELATED COMPONENTS
    // ==============================================

    for (const item of related) {

        if (item === query) {
            score += 500;
        }

        else if (item.startsWith(query)) {
            score += 300;
        }

        else if (item.includes(query)) {
            score += 100;
        }
    }


    // ==============================================
    // SUMMARY
    // ==============================================

    if (summary.includes(query)) {
        score += 100;
    }


    return score;
}


// --------------------------------------------------
// LOAD SEARCH INDEX
// --------------------------------------------------

async function performSearch() {

    if (!query) {
        searchTitle.textContent = "Search for any Component";
        return;
    }

    searchTitle.textContent = `Search results for '${query}'`;

    try {
        const response = await fetch("/scripts/search-index.json");
        if (!response.ok) {
            throw new Error("Failed to load search index.");
        }
        const components = await response.json();

        // Calculate scores
        const results = components
            .map(component => ({
                component: component,
                score: getScore(component, query)
            }))
            // Remove components with no match
            .filter(result => result.score > 0)
            // Highest score first
            .sort((a, b) => b.score - a.score)
            // Maximum 5 results
            .slice(0, 12);

        renderResults(results);

    }

    catch (error) {
        console.error(error);

        searchTitle.textContent = "Unable to Load Results :(";
    }
}


// --------------------------------------------------
// DISPLAY RESULTS
// --------------------------------------------------

function renderResults(results) {

    if (results.length === 0) {
        searchTitle.textContent = `No components found for '${query}'`;
        return;
    } else {
        searchTitle.textContent = `Best Match for '${query}'`;
    }

    const cards = results
        .map(({ component }) => `<a class="card" href="${component.url}">
      <img loading="lazy" src="/thumbnail/${component.id.toLowerCase()}.webp" alt="${escapeHTML(component.name)}">
      <h3>${escapeHTML(component.name)}</h3>
      <div><h2 class="label">${escapeHTML(component.category)}</h2></div>
      <p>${escapeHTML(component.summary.split('.')[0] || "")}.</p></a>`)
        .join('\n');


    resultsContainer.innerHTML = `${cards}`;
}


// --------------------------------------------------
// HTML ESCAPING
// --------------------------------------------------

function escapeHTML(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


// --------------------------------------------------
// START
// --------------------------------------------------

performSearch();