import "./style.css";
import { initTabs } from "./ui/tabs.js";
import { initLibrary } from "./ui/library.js";
import { initLayers } from "./ui/layers.js";
import { initEditPanel } from "./ui/edit.js";
import { initUpload } from "./ui/upload.js";
import { initText } from "./ui/text.js";
import { initTopbar } from "./ui/topbar.js";
import { initViewer } from "./viewer/viewer.js";
import { initModel } from "./ui/model.js";
import { initFavorites } from "./ui/favorites.js";

initTabs();
initLibrary();
initLayers();
initEditPanel();
initUpload();

const textEditor = initText();

initFavorites(textEditor);

const viewer = initViewer();

initTopbar(viewer.exportImage);
initModel();
