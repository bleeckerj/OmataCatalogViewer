// import { invoke } from '@tauri-apps/api/tauri';
import { CatalogSchema } from '../../catalog_schema';

//import { listen } from '@tauri-apps/api/event'

const { invoke } = window.__TAURI__.core;

// State
let catalogData: any = null;
let zoomLevel = 3; // 1 = largest, 5 = smallest
let currentPage = 0;
const imagesPerPageOptions = [12, 24, 48, 96, 192];

// Load JSON via Tauri
export async function openCatalog() {
  try {
    const jsonStr = await invoke('open_catalog_json');
    const parsed = JSON.parse(jsonStr);
    const result = CatalogSchema.safeParse(parsed);
    if (!result.success) {
      alert('Invalid catalog format!');
      return;
    }
    catalogData = result.data;
    renderGrid();
  } catch (e) {
    alert('Failed to load catalog: ' + e);
  }
}

// Save JSON via Tauri
export async function saveCatalog() {
  if (!catalogData) return;
  try {
    await invoke('save_catalog_json', { json_data: JSON.stringify(catalogData) });
    alert('Catalog saved!');
  } catch (e) {
    alert('Failed to save catalog: ' + e);
  }
}

// Zoom controls
export function setZoom(level: number) {
  zoomLevel = Math.max(0, Math.min(imagesPerPageOptions.length - 1, level));
  renderGrid();
}

// Paging controls
export function setPage(page: number) {
  currentPage = page;
  renderGrid();
}

// Render Masonry/Grid layout
function renderGrid() {
  const container = document.getElementById('image-grid');
  if (!container || !catalogData) return;
  container.innerHTML = '';
  const files = getAllFiles();
  const imagesPerPage = imagesPerPageOptions[zoomLevel];
  const start = currentPage * imagesPerPage;
  const end = start + imagesPerPage;
  const pageFiles = files.slice(start, end);

  // Masonry layout with Tailwind
  container.className = `grid grid-cols-${Math.max(2, Math.min(8, Math.floor(Math.sqrt(imagesPerPage))) )} gap-2`;

  pageFiles.forEach((file, idx) => {
    const div = document.createElement('div');
    div.className = 'bg-white rounded shadow p-2 flex flex-col items-center';
    // Thumbnail
    if (file.filepath) {
      const img = document.createElement('img');
      img.src = 'file://' + file.filepath;
      img.className = 'object-cover w-full h-32 mb-2 rounded';
      div.appendChild(img);
    }
    // Metadata
    const meta = document.createElement('div');
    meta.className = 'text-xs mb-1';
    meta.innerText = `${file.filename || ''}\n${file.extension || ''}`;
    div.appendChild(meta);
    // Selected checkbox
    const sel = document.createElement('input');
    sel.type = 'checkbox';
    sel.checked = !!file.selected;
    sel.onchange = () => {
      file.selected = sel.checked;
    };
    div.appendChild(sel);
    // Notes
    const notes = document.createElement('input');
    notes.type = 'text';
    notes.value = file.notes || '';
    notes.placeholder = 'Notes';
    notes.className = 'mt-1 w-full text-xs border rounded';
    notes.onchange = () => {
      file.notes = notes.value;
    };
    div.appendChild(notes);
    container.appendChild(div);
  });
}

function getAllFiles() {
  if (!catalogData) return [];
  // Flatten all files from sequences, clusters, and unclustered
  const seqFiles = catalogData.sequences.flatMap((s: any) => s.files);
  const clFiles = catalogData.clusters.flatMap((c: any) => c.files);
  const unFiles = catalogData.unclustered;
  return [...seqFiles, ...clFiles, ...unFiles];
}

// ...add event listeners for zoom/paging controls in your main UI code...
document.getElementById('open-btn')!.onclick = openCatalog;
document.getElementById('save-btn')!.onclick = saveCatalog;
document.getElementById('zoom-range')!.oninput = (e) => setZoom(Number((e.target as HTMLInputElement).value));
document.getElementById('prev-page')!.onclick = () => setPage(Math.max(0, currentPage - 1));
document.getElementById('next-page')!.onclick = () => setPage(currentPage + 1);
