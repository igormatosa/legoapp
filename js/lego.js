document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("lego-container");
  const search = document.getElementById("search");
  const message = document.getElementById("message");
  const totalCount = document.getElementById("total-count");
  const resultsLabel = document.getElementById("results-label");
  let sets = [];

  function render() {
    const query = search.value.trim().toLowerCase();
    const filtered = sets.filter((item) =>
      item.set.set_num.toLowerCase().includes(query)
    );

    container.replaceChildren();
    totalCount.textContent = sets.length;
    resultsLabel.textContent = query
      ? `Pronađeno setova: ${filtered.length}`
      : `Prikazano setova: ${filtered.length}`;
    message.hidden = filtered.length !== 0;
    message.textContent = query
      ? "Nema setova za ovaj broj. Pokušaj s drugim brojem."
      : "Tvoja kolekcija je trenutno prazna.";

    filtered.forEach((item, index) => {
      const set = item.set;
      const card = document.createElement("article");
      card.className = "lego-set";

      const imageArea = document.createElement("div");
      imageArea.className = "lego-image";
      const number = document.createElement("span");
      number.className = "lego-number";
      number.textContent = `# ${set.set_num}`;
      imageArea.append(number);

      if (set.set_img_url) {
        const image = document.createElement("img");
        image.src = set.set_img_url;
        image.alt = set.name;
        image.loading = "lazy";
        imageArea.append(image);
      } else {
        const placeholder = document.createElement("span");
        placeholder.className = "image-placeholder";
        placeholder.textContent = "✳";
        placeholder.setAttribute("aria-label", "Slika nije dostupna");
        imageArea.append(placeholder);
      }

      const details = document.createElement("div");
      details.className = "lego-details";
      const category = document.createElement("span");
      category.className = "card-kicker";
      category.textContent = "LEGO® SET";
      const name = document.createElement("h3");
      name.textContent = set.name;
      const bottom = document.createElement("div");
      bottom.className = "card-bottom";
      const setNumber = document.createElement("span");
      setNumber.textContent = `SET ${set.set_num}`;
      const cardIndex = document.createElement("span");
      cardIndex.textContent = String(index + 1).padStart(2, "0");
      bottom.append(setNumber, cardIndex);
      details.append(category, name, bottom);
      card.append(imageArea, details);
      container.append(card);
    });
  }

  async function loadSets() {
    try {
      const tokenResponse = await fetch("./php/lego.php");
      if (!tokenResponse.ok) throw new Error(`Token HTTP ${tokenResponse.status}`);
      const tokenData = await tokenResponse.json();
      if (!tokenData.user_token) throw new Error("Nije moguće dohvatiti token.");

      const base = `https://rebrickable.com/api/v3/users/${encodeURIComponent(tokenData.user_token)}/sets/`;
      let next = `${base}?page_size=100`;
      const loaded = [];
      while (next) {
        const url = new URL(next);
        if (url.origin !== "https://rebrickable.com" || url.pathname !== new URL(base).pathname) {
          throw new Error("Neispravna adresa sljedeće stranice.");
        }
        const response = await fetch(url.href, {
          headers: {
            Accept: "application/json",
            Authorization: "key 3660c65ae94b3e779d353f337b61b565",
          },
        });
        if (!response.ok) throw new Error(`Rebrickable HTTP ${response.status}`);
        const data = await response.json();
        if (!Array.isArray(data.results)) throw new Error("Neispravan odgovor kolekcije.");
        loaded.push(...data.results);
        next = data.next;
      }
      sets = loaded;
      container.setAttribute("aria-busy", "false");
      render();
    } catch (error) {
      console.error("Greška pri dohvaćanju kolekcije:", error);
      container.setAttribute("aria-busy", "false");
      resultsLabel.textContent = "Kolekcija nije učitana";
      message.textContent = "Nismo uspjeli učitati kolekciju. Osvježi stranicu i pokušaj ponovno.";
      message.hidden = false;
    }
  }

  search.addEventListener("input", () => {
    if (container.getAttribute("aria-busy") === "false" && sets.length) render();
  });
  loadSets();
});
