const searchBar = document.getElementById("searchbar");

if (searchBar) {
    const params = new URLSearchParams(window.location.search);
    const existingQuery = params.get("q");

    if (existingQuery) {
        searchBar.value = existingQuery;
    }

    searchBar.addEventListener("keydown", function (event) {
        if (event.key !== "Enter") {
            return;
        }

        const query = searchBar.value.trim();
        if (!query) {
            return;
        }

        window.location.href =`/searchresults.html?q=${encodeURIComponent(query)}`;
    });
}
