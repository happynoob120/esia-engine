// Add this new section at the top of your script.js file
// Notification Bell & Update Logic
document.addEventListener('DOMContentLoaded', () => {
    const notificationBell = document.getElementById('notificationBell');
    const notificationDot = document.getElementById('notificationDot');
    
    // A unique ID for the latest update. Change this string to trigger a new notification for users.
    const LATEST_UPDATE_ID = 'v1.0.3'; 

    // Check if the user has seen the latest update.
    const lastSeenUpdate = localStorage.getItem('lastSeenUpdate');
    
    // If the latest update ID doesn't match the one stored in local storage, show the dot.
    if (lastSeenUpdate !== LATEST_UPDATE_ID) {
        notificationDot.style.display = 'block';
    } else {
        notificationDot.style.display = 'none';
    }

    notificationBell.addEventListener('click', () => {
        // Hide the dot when the bell is clicked.
        notificationDot.style.display = 'none';

        // Save the latest update ID to localStorage so the dot doesn't reappear.
        localStorage.setItem('lastSeenUpdate', LATEST_UPDATE_ID);

        // Display an alert or a modal with the update information.
        // You can customize this message or replace the alert with a more advanced modal.
        alert("Latest Update v1.1, October Update \n- first October Update \n- New Update on October 20th on Diwali \n- New calculator added with scientefic operations \n- Banner Addded");
    });
});
// -------------------- End of New Code --------------------


const apiKey = '9142c026e152476dab871f9481357860'; // Replace with your actual API key
const newsUrl = `https://newsapi.org/v2/top-headlines?country=in&category=general&apiKey=${apiKey}`;

function fetchNews() {
    fetch(newsUrl)
        .then(response => response.json())
        .then(data => {
            let newsContainer = document.getElementById('newsResults');
            newsContainer.innerHTML = ""; // Clear previous news

            if (data.articles.length > 0) {
                data.articles.forEach(article => {
                    let newsItem = document.createElement("div");
                    newsItem.innerHTML = `
                        <h3>${article.title}</h3>
                        <p>${article.description || 'No description available.'}</p>
                        <a href="${article.url}" target="_blank">Read More</a>
                        <hr>
                    `;
                    newsContainer.appendChild(newsItem);
                });
            } else {
                newsContainer.innerHTML = "No news available.";
            }
        })
        .catch(error => console.error("Error fetching news:", error));
}

// Wikipedia Search Function
function searchWikipedia(query) {
    let url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            let results = document.getElementById('wikiResults');
            results.innerHTML = ""; // Clear previous results

            if (data.query.search.length > 0) {
                data.query.search.forEach(article => {
                    let link = document.createElement("a");
                    link.href = `https://en.wikipedia.org/wiki/${article.title.replace(/ /g, "_")}`;
                    link.target = "_blank";
                    link.innerText = article.title;
                    results.appendChild(link);
                    results.appendChild(document.createElement("br"));
                });
            } else {
                results.innerText = "No Wikipedia results found.";
            }
        })
        .catch(error => console.error("Error fetching Wikipedia data:", error));
}

// YouTube Video Search Function
function searchYouTube(query) {
    let apiKey = "AIzaSyA84YNnkLgti2T-Woo8ItgUTRoIh8YJBPA"; // Replace with your valid API key
    let url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=5&key=${apiKey}`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            let results = document.getElementById('youtubeResults');
            results.innerHTML = ""; // Clear previous results

            if (data.items && data.items.length > 0) {
                data.items.forEach(video => {
                    if (video.id && video.id.videoId) {
                        let videoId = video.id.videoId;
                        let title = video.snippet.title;
                        let thumbnail = video.snippet.thumbnails.medium.url;

                        let videoElement = document.createElement("div");
                        videoElement.innerHTML = `
                            <a href="https://www.youtube.com/watch?v=${videoId}" target="_blank">
                                <img src="${thumbnail}" alt="${title}" style="width:200px;">
                                <p>${title}</p>
                            </a>
                        `;
                        results.appendChild(videoElement);
                    }
                });
            } else {
                results.innerText = "No YouTube results found.";
            }
        })
        .catch(error => console.error("Error fetching YouTube data:", error));
}

// Function to get a Direct Answer summary from Wikipedia
async function searchAI(query) {
    const aiResultsContainer = document.getElementById('aiResults');
    aiResultsContainer.innerHTML = "<i>Searching for a direct answer...</i>";

    try {
        // Step 1: Search for the query to find the most relevant page title
        const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*`;
        const searchResponse = await fetch(searchUrl);
        const searchData = await searchResponse.json();

        if (!searchData.query.search || searchData.query.search.length === 0) {
            aiResultsContainer.innerHTML = "No direct answer found for this query.";
            return;
        }

        const topResultTitle = searchData.query.search[0].title;

        // Step 2: Fetch the summary (extract) for that specific page title
        const extractUrl = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&exintro=true&explaintext=true&redirects=1&titles=${encodeURIComponent(topResultTitle)}&origin=*`;
        const extractResponse = await fetch(extractUrl);
        const extractData = await extractResponse.json();
        
        const pages = extractData.query.pages;
        const pageId = Object.keys(pages)[0];

        if (pageId !== "-1" && pages[pageId].extract) {
            let extract = pages[pageId].extract;
            if (extract.length > 500) {
                extract = extract.substring(0, 500) + '...';
            }
            aiResultsContainer.innerHTML = `<p>${extract}</p>`;
            const pageTitle = pages[pageId].title;
            aiResultsContainer.innerHTML += `<a href="https://en.wikipedia.org/wiki/${encodeURIComponent(pageTitle)}" target="_blank">Source: Wikipedia</a>`;
        } else {
            aiResultsContainer.innerHTML = "No direct answer found for this query.";
        }
    } catch (error) {
        console.error("Error fetching Wikipedia summary:", error);
        aiResultsContainer.innerHTML = "Sorry, something went wrong while getting a direct answer.";
    }
}

// Function to perform search across sources
function searchFunction() {
    let input = document.getElementById('searchBox').value.trim();
    if (!input) return; // Do not search for empty strings

    let links = document.querySelectorAll("#results li a");
    let found = false;

    searchWikipedia(input); // Wikipedia search
    searchYouTube(input); // YouTube search
    searchAI(input); // AI search
    updateSearchHistory(input); // Save search history

    links.forEach(link => {
        let tags = link.getAttribute("data-tags");
        if (tags) {
            tags = tags.toLowerCase();
            if (tags.includes(input.toLowerCase())) {
                link.parentElement.style.display = "block";
                found = true;
            } else {
                link.parentElement.style.display = "none";
            }
        } else {
            // If a link has no tags, don't display it in search results
            link.parentElement.style.display = "none";
        }
    });

    document.getElementById('result').innerText = found ? "Match found!" : "No match found.";
}

// 🆕 Fixed Search History Function
function updateSearchHistory(query) {
    if (!query) return;

    let historyList = document.getElementById("searchHistoryList");
    if (!historyList) return;

    let storedHistory = JSON.parse(localStorage.getItem("searchHistory")) || [];
    if (storedHistory.includes(query)) return; // Avoid adding duplicates

    let newEntry = document.createElement("li");
    newEntry.textContent = query;
    historyList.appendChild(newEntry);

    storedHistory.push(query);
    localStorage.setItem("searchHistory", JSON.stringify(storedHistory));
}

// 🆕 Load history on page load
document.addEventListener("DOMContentLoaded", () => {
    // Check if we are on a page that needs news, e.g. newsesia.html
    if (document.getElementById('newsResults')) {
        fetchNews();
    }
    
    let storedHistory = JSON.parse(localStorage.getItem("searchHistory")) || [];
    let historyList = document.getElementById("searchHistoryList");

    if (historyList) {
        historyList.innerHTML = ''; // Clear any static content
        storedHistory.forEach(query => {
            let entry = document.createElement("li");
            entry.textContent = query;
            historyList.appendChild(entry);
        });
    }
});

function clearSearchHistory() {
    localStorage.removeItem("searchHistory");
    let historyList = document.getElementById("searchHistoryList");
    if (historyList) {
        historyList.innerHTML = ""; // This now correctly targets the <ul>
    }
}

// Trigger search when pressing "Enter"
document.getElementById("searchBox").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        searchFunction();
    }
});

// --- Settings Modal Logic ---
const settingsModal = document.getElementById("settingsModal");
const settingsBtn = document.getElementById("settingsBtn");
const closeBtn = document.querySelector(".close-btn");
const saveSettingsBtn = document.getElementById("saveSettings");
const resetSettingsBtn = document.getElementById("resetSettings");

// Open and close modal
settingsBtn.onclick = () => { settingsModal.style.display = "block"; }
closeBtn.onclick = () => { settingsModal.style.display = "none"; }
window.onclick = (event) => {
    if (event.target == settingsModal) {
        settingsModal.style.display = "none";
    }
}

// DOM elements for settings
const bgColorInput = document.getElementById("bgColor");
const textSizeInput = document.getElementById("textSize");
const textSizeValue = document.getElementById("textSizeValue");
const fontSelector = document.getElementById("fontSelector");
const root = document.documentElement;

// Function to apply settings
function applySettings(settings) {
    root.style.setProperty('--bg-color', settings.bgColor);
    root.style.setProperty('--base-font-size', `${settings.textSize}px`);
    root.style.setProperty('--font-sans', settings.font);
    
    // Update UI controls to reflect current settings
    bgColorInput.value = settings.bgColor;
    textSizeInput.value = settings.textSize;
    textSizeValue.textContent = `${settings.textSize}px`;
    fontSelector.value = settings.font;
}

// Load settings from localStorage
function loadSettings() {
    const savedSettings = JSON.parse(localStorage.getItem('userSettings'));
    const defaultSettings = {
        bgColor: '#1a1a1d',
        textSize: 16,
        font: "'Inter', sans-serif"
    };
    
    const currentSettings = { ...defaultSettings, ...savedSettings };
    applySettings(currentSettings);
}

// Save settings to localStorage
saveSettingsBtn.onclick = () => {
    const settingsToSave = {
        bgColor: bgColorInput.value,
        textSize: textSizeInput.value,
        font: fontSelector.value
    };
    localStorage.setItem('userSettings', JSON.stringify(settingsToSave));
    applySettings(settingsToSave);
    settingsModal.style.display = "none";
};

// Reset settings to default
resetSettingsBtn.onclick = () => {
    localStorage.removeItem('userSettings');
    loadSettings(); // Reloads the default settings
    settingsModal.style.display = "none"; // Close modal
};

// Update text size display in real-time
textSizeInput.oninput = () => {
    textSizeValue.textContent = `${textSizeInput.value}px`;
}

// Load settings when the page loads
document.addEventListener('DOMContentLoaded', loadSettings);

// --- Firebase Integration ---
const firebaseConfig = {
    apiKey: "AIzaSyBY2tRA040jyr1H70mz5LMLQlZxyWuk6xg",
    authDomain: "esiaadmin-56006.firebaseapp.com",
    projectId: "esiaadmin-56006",
    storageBucket: "esiaadmin-56006.appspot.com",
    messagingSenderId: "719882662561",
    appId: "1:719882662561:web:7f7d3089a1e5c2d17c36e0",
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// --- Visitor Presence Tracking ---
function getOrSetVisitorId() {
    let visitorId = localStorage.getItem('visitorId');
    if (!visitorId) {
        visitorId = 'visitor_' + Date.now() + '_' + Math.random().toString(36).substring(2, 15);
        localStorage.setItem('visitorId', visitorId);
    }
    return visitorId;
}

const visitorId = getOrSetVisitorId();
const presenceRef = db.collection('presence').doc(visitorId);

function updatePresence() {
    presenceRef.set({
        lastSeen: Date.now()
    }, { merge: true });
}

// --- Dynamic Link Loading ---
function loadDynamicLinks() {
    const resultsList = document.getElementById('results');
    if (resultsList) {
        db.collection('links').onSnapshot(snapshot => {
            resultsList.innerHTML = ''; // Clear existing static links
            snapshot.forEach(doc => {
                const link = doc.data();
                const li = document.createElement('li');
                li.innerHTML = `<a href="${link.url}" data-tags="${link.tags}">${link.title}</a>`;
                resultsList.appendChild(li);
            });
        }, error => {
            console.error("Error fetching links: ", error);
            resultsList.innerHTML = '<li>Error loading links.</li>';
        });
    }
}

// Set initial presence and load content on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    updatePresence();
    setInterval(updatePresence, 60 * 1000); // Update every 60 seconds
    loadDynamicLinks();
});