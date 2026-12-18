const KEY = 'my-life-os-v2';
const LEGACY_KEYS = ['my-life-os-v1'];
export function loadData() {
  try {
    const current = localStorage.getItem(KEY);
    if (current) return JSON.parse(current);
    for (const key of LEGACY_KEYS) {
      const old = localStorage.getItem(key);
      if (old) { const parsed = JSON.parse(old); localStorage.setItem(KEY, JSON.stringify(parsed)); return parsed; }
    }
    return null;
  } catch { return null; }
}
export function saveData(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
  catch { return false; }
}
const DB='my-life-os-files', STORE='files';
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE,{keyPath:'id'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
export async function saveFile(file, metadata={}){const db=await openDB();const record={id:crypto.randomUUID(),name:file.name,type:file.type,size:file.size,blob:file,createdAt:new Date().toISOString(),...metadata};return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(record);tx.oncomplete=()=>resolve(record);tx.onerror=()=>reject(tx.error);});}
export async function getFiles(){const db=await openDB();return new Promise((resolve,reject)=>{const req=db.transaction(STORE).objectStore(STORE).getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);});}
export async function deleteFile(id){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
export async function readFile(id){const db=await openDB();return new Promise((resolve,reject)=>{const req=db.transaction(STORE).objectStore(STORE).get(id);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);});}
export async function replaceAllFiles(records){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite'),store=tx.objectStore(STORE);store.clear();records.forEach(r=>store.put(r));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
