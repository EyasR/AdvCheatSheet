// Global variables
let allData = [];
const container = document.getElementById("app-container");
const searchBar = document.getElementById("search-bar");
const viewToggleBtn = document.getElementById("view-toggle");
const themeToggleBtn = document.getElementById("theme-toggle");
const addItemForm = document.getElementById("add-item-form");
const clearDataBtn = document.getElementById("clear-data-btn");
const toggleFormBtn = document.getElementById("toggle-form-btn");
const formWrapper = document.getElementById("form-wrapper");

// 1. LOAD DATA (Checks Local Storage first, then falls back to JSON)
async function loadData() {
  const savedData = localStorage.getItem("myCheatSheetData");

  if (savedData) {
    allData = JSON.parse(savedData);
    renderCards(allData);
  } else {
    try {
      const response = await fetch('data.json');
      allData = await response.json();
      renderCards(allData);
    } catch (error) {
      console.error("Error loading JSON!", error);
      container.innerHTML = "<h3>⚠️ Could not load data. Ensure you are running Live Server!</h3>";
    }
  }
}

// 2. RENDER THE CARDS TO THE SCREEN
function renderCards(dataToRender) {
  container.innerHTML = ""; 

  const languages = ["HTML", "CSS", "JavaScript"];

  languages.forEach(lang => {
    const langItems = dataToRender.filter(item => item.language === lang);

    if (langItems.length > 0) {
      const title = document.createElement("h2");
      title.className = "section-title";
      title.innerText = lang;
      container.appendChild(title);

      langItems.forEach(item => {
        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
          <h3>${item.title}</h3>
          <p>${item.description}</p>
          <div class="code-container">
            <button class="copy-btn">Copy</button>
            <pre><code>${item.code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>
          </div>
        `;
        container.appendChild(card);
      });
    }
  });
}

// 3. COPY TO CLIPBOARD (Using Event Delegation)
container.addEventListener("click", (event) => {
  if (event.target.classList.contains("copy-btn")) {
    
    const button = event.target;
    const codeBlock = button.nextElementSibling; 
    const textToCopy = codeBlock.innerText;

    navigator.clipboard.writeText(textToCopy).then(() => {
      button.innerText = "Copied!";
      setTimeout(() => { button.innerText = "Copy"; }, 2000);
    }).catch(err => {
      console.error("Failed to copy!", err);
      alert("Copy failed! Make sure you are using a local server (Live Server).");
    });
  }
});

// 4. SEARCH FEATURE
searchBar.addEventListener("input", (event) => {
  const searchTerm = event.target.value.toLowerCase();
  
  const filteredData = allData.filter(item => 
    item.title.toLowerCase().includes(searchTerm) || 
    item.description.toLowerCase().includes(searchTerm)
  );
  
  renderCards(filteredData);
});

// 5. VIEW TOGGLE (Grid vs List)
viewToggleBtn.addEventListener("click", () => {
  if (container.classList.contains("grid-view")) {
    container.classList.remove("grid-view");
    container.classList.add("list-view");
    viewToggleBtn.innerText = "Switch to Grid View";
  } else {
    container.classList.remove("list-view");
    container.classList.add("grid-view");
    viewToggleBtn.innerText = "Switch to List View";
  }
});

// 6. DARK MODE TOGGLE
themeToggleBtn.addEventListener("click", () => {
  const currentTheme = document.body.getAttribute("data-theme");
  
  if (currentTheme === "dark") {
    document.body.removeAttribute("data-theme");
    themeToggleBtn.innerText = "🌙 Dark Mode";
  } else {
    document.body.setAttribute("data-theme", "dark");
    themeToggleBtn.innerText = "☀️ Light Mode";
  }
});

// 7. ADD NEW ITEM TO CHEAT SHEET
addItemForm.addEventListener("submit", (event) => {
  event.preventDefault(); 

  const newItem = {
    language: document.getElementById("new-lang").value,
    title: document.getElementById("new-title").value,
    description: document.getElementById("new-desc").value,
    code: document.getElementById("new-code").value
  };

  allData.push(newItem);
  localStorage.setItem("myCheatSheetData", JSON.stringify(allData));
  renderCards(allData);
  addItemForm.reset(); 
});

// 8. RESET DATA
clearDataBtn.addEventListener("click", () => {
  const confirmReset = confirm("Are you sure? This will delete any custom snippets you added!");
  
  if (confirmReset) {
    localStorage.removeItem("myCheatSheetData");
    location.reload(); 
  }
});

// 9. TOGGLE COLLAPSIBLE FORM
toggleFormBtn.addEventListener("click", () => {
  formWrapper.classList.toggle("collapsed");
  
  if (formWrapper.classList.contains("collapsed")) {
    toggleFormBtn.innerText = "Show Form";
  } else {
    toggleFormBtn.innerText = "Hide Form";
  }
});

// Start the app!
loadData();