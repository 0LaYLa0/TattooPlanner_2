const KEYS = {
  fonts: "tattooplanner-fav-fonts",
  designs: "tattooplanner-fav-designs",
  images: "tattooplanner-fav-images",
};

const listeners = [];

function load(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

const favorites = {
  fonts: load(KEYS.fonts),
  designs: load(KEYS.designs),
  images: load(KEYS.images),
};

export function subscribeFavorites(fn) {
  listeners.push(fn);
}

function save(type, items) {
  try {
    localStorage.setItem(KEYS[type], JSON.stringify(items));
  } catch {
    alert(
      "Nie udało się zapisać ulubionych. Pamięć przeglądarki może być pełna.",
    );
    return false;
  }

  favorites[type] = items;
  listeners.forEach((fn) => fn());

  return true;
}

export function getFavoriteFonts() {
  return [...favorites.fonts];
}

export function getFavoriteDesigns() {
  return [...favorites.designs];
}

export function getFavoriteImages() {
  return [...favorites.images];
}

export function isFavoriteFont(name) {
  return favorites.fonts.includes(name);
}

export function isFavoriteDesign(name) {
  return favorites.designs.includes(name);
}

export function isFavoriteImage(src) {
  return favorites.images.some((image) => image.src === src);
}

export function toggleFavoriteFont(name) {
  const items = isFavoriteFont(name)
    ? favorites.fonts.filter((font) => font !== name)
    : [...favorites.fonts, name];

  return save("fonts", items);
}

export function toggleFavoriteDesign(name) {
  const items = isFavoriteDesign(name)
    ? favorites.designs.filter((design) => design !== name)
    : [...favorites.designs, name];

  return save("designs", items);
}

export function toggleFavoriteImage(image) {
  const items = isFavoriteImage(image.src)
    ? favorites.images.filter((item) => item.src !== image.src)
    : [...favorites.images, image];

  return save("images", items);
}
