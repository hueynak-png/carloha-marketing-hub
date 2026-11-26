const STORAGE_KEY = "carloha_saved_assets_v1";
const MAX_RECENT = 24;

function emitUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("carloha:saved-updated"));
  }
}

export function getSavedAssets() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSavedAssets(list) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_RECENT)));
    emitUpdate();
  } catch {
    // Ignore storage quota errors cleanly.
  }
}

export function isAssetSaved(id) {
  return getSavedAssets().some(item => item.id === id && item.starred);
}

export function toggleSavedAsset(asset) {
  if (!asset?.id) return false;
  const list = getSavedAssets();
  const idx = list.findIndex(item => item.id === asset.id);
  let nowSaved = true;

  if (idx >= 0) {
    nowSaved = !list[idx].starred;
    list[idx] = {
      ...list[idx],
      ...asset,
      starred: nowSaved,
      updatedAt: Date.now(),
    };
  } else {
    list.unshift({
      ...asset,
      starred: true,
      updatedAt: Date.now(),
    });
  }

  writeSavedAssets(list);
  return nowSaved;
}

export function recordRecentAsset(asset) {
  if (!asset?.id) return;
  const list = getSavedAssets();
  const existing = list.find(item => item.id === asset.id);
  const filtered = list.filter(item => item.id !== asset.id);
  filtered.unshift({
    ...asset,
    starred: Boolean(existing?.starred),
    updatedAt: Date.now(),
  });
  writeSavedAssets(filtered);
}
