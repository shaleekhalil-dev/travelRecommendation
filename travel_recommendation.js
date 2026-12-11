const searchInput = document.getElementById("searchInput");
const btnSearch = document.getElementById("btnSearch");
const btnClear = document.getElementById("btnClear");
const resultsDiv = document.getElementById("results");

function getLocalTime(timeZone) {
  if (!timeZone) return "";
  try {
    const options = {
      timeZone,
      hour12: true,
      hour: "numeric",
      minute: "numeric",
      second: "numeric"
    };
    return `Current Local Time: ${new Date().toLocaleTimeString("en-US", options)}`;
  } catch {
    return "";
  }
}

function renderResults(items) {
  resultsDiv.innerHTML = "";

  if (!items.length) {
    resultsDiv.innerHTML = '<p class="placeholder-text">No destinations found. Try searching for <strong>beach</strong>, <strong>temple</strong>, or <strong>country</strong>.</p>';
    return;
  }

  items.forEach(item => {
    const card = document.createElement("div");
    card.className = "result-card";
    const localTimeText = getLocalTime(item.timeZone);
    card.innerHTML = `
      <img src="${item.imageUrl}" alt="${item.name}">
      <div class="result-card-body">
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        ${localTimeText ? `<p class="local-time">${localTimeText}</p>` : ""}
      </div>
    `;
    resultsDiv.appendChild(card);
  });
}

function searchRecommendations() {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) {
    resultsDiv.innerHTML = '<p class="placeholder-text">Please enter a keyword such as <strong>beach</strong>, <strong>temple</strong>, or <strong>country</strong>.</p>';
    return;
  }

  fetch("./travel_recommendation_api.json")
    .then(response => response.json())
    .then(data => {
      let matches = [];

      if (query.includes("beach")) {
        matches = data.beaches;
      } else if (query.includes("temple")) {
        matches = data.temples;
      } else if (query.includes("countr")) {
        data.countries.forEach(country => {
          matches.push(...country.cities);
        });
      } else {
        data.countries.forEach(country => {
          if (country.name.toLowerCase().includes(query)) {
            matches.push(...country.cities);
          } else {
            country.cities.forEach(city => {
              if (city.name.toLowerCase().includes(query)) matches.push(city);
            });
          }
        });
        data.temples.forEach(t => {
          if (t.name.toLowerCase().includes(query)) matches.push(t);
        });
        data.beaches.forEach(b => {
          if (b.name.toLowerCase().includes(query)) matches.push(b);
        });
      }

      renderResults(matches);
    })
    .catch(error => {
      console.error("Error fetching recommendations:", error);
      resultsDiv.innerHTML = '<p class="placeholder-text">Failed to load recommendations.</p>';
    });
}

function clearResults() {
  searchInput.value = "";
  resultsDiv.innerHTML = '<p class="placeholder-text">Results cleared. Enter <strong>beach</strong>, <strong>temple</strong>, or <strong>country</strong> to search again.</p>';
}

btnSearch.addEventListener("click", searchRecommendations);
btnClear.addEventListener("click", clearResults);
searchInput.addEventListener("keypress", event => {
  if (event.key === "Enter") searchRecommendations();
});
