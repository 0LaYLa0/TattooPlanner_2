import { designs } from "../data/designs.js";
import { fonts } from "../data/fonts.js";
import { addTattoo } from "../state.js";

import {
  getFavoriteDesigns,
  getFavoriteFonts,
  getFavoriteImages,
  toggleFavoriteDesign,
  toggleFavoriteFont,
  toggleFavoriteImage,
  subscribeFavorites,
} from "../data/favorites.js";

export function initFavorites(textEditor) {
  const designsGrid = document.getElementById("favorites-designs");
  const fontsList = document.getElementById("favorites-fonts");
  const imagesGrid = document.getElementById("favorites-images");

  function showEmpty(container, message) {
    const empty = document.createElement("p");
    empty.className = "muted favorites-empty";
    empty.textContent = message;
    container.appendChild(empty);
  }

  function createHeart(className, onClick) {
    const heart = document.createElement("button");

    heart.className = className + " on";
    heart.textContent = "♥";
    heart.title = "Usuń z ulubionych";

    heart.addEventListener("click", (e) => {
      e.stopPropagation();
      onClick();
    });

    return heart;
  }

  function createTile(item, remove) {
    const tile = document.createElement("div");
    tile.className = "tile";
    tile.title = item.name;

    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.name;

    const heart = createHeart("tile-heart", remove);

    tile.append(img, heart);

    tile.addEventListener("click", () => {
      addTattoo({
        name: item.name,
        src: item.src,
      });
    });

    return tile;
  }

  // Ulubione wzory z biblioteki
  function renderDesigns() {
    designsGrid.innerHTML = "";

    const saved = getFavoriteDesigns();

    const visible = designs.filter((design) => saved.includes(design.name));

    if (!visible.length) {
      showEmpty(designsGrid, "Nie masz jeszcze zapisanych wzorów.");
      return;
    }

    visible.forEach((design) => {
      const tile = createTile(design, () => {
        toggleFavoriteDesign(design.name);
      });

      designsGrid.appendChild(tile);
    });
  }

  // Ulubione czcionki
  function renderFonts() {
    fontsList.innerHTML = "";

    const saved = getFavoriteFonts();

    const visible = fonts.filter((font) => saved.includes(font.name));

    if (!visible.length) {
      showEmpty(fontsList, "Nie masz jeszcze zapisanych czcionek.");
      return;
    }

    visible.forEach((font) => {
      const row = document.createElement("div");
      row.className = "font-row";

      const main = document.createElement("div");
      main.className = "font-main";

      const sample = document.createElement("span");
      sample.className = "font-sample";
      sample.style.fontFamily = `"${font.name}", ${font.fallback}`;
      sample.style.fontWeight = font.weight;
      sample.textContent = "Twój napis";

      const name = document.createElement("span");
      name.className = "font-name";
      name.textContent = font.name;

      main.append(sample, name);

      const heart = createHeart("icon-btn", () => {
        toggleFavoriteFont(font.name);
      });

      row.append(main, heart);

      row.addEventListener("click", () => {
        document.querySelector('.tab[data-panel="text"]').click();
        textEditor.selectFont(font.name);
      });

      fontsList.appendChild(row);
    });
  }

  // Ulubione obrazy użytkownika
  function renderImages() {
    imagesGrid.innerHTML = "";

    const saved = getFavoriteImages();

    if (!saved.length) {
      showEmpty(imagesGrid, "Nie masz jeszcze zapisanych obrazów.");
      return;
    }

    saved.forEach((image) => {
      const tile = createTile(image, () => {
        toggleFavoriteImage(image);
      });

      imagesGrid.appendChild(tile);
    });
  }

  function render() {
    renderDesigns();
    renderFonts();
    renderImages();
  }

  subscribeFavorites(render);
  render();
}
