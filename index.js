const lugares = [
  { id: 1, nombre: "Parque Central", lat: 19.817164, lng: -97.360671, descripcion: "Parque de Teziutlán.", tipo: "inorganica" },
  { id: 2, nombre: "Calle 16 de septiembre", lat: 19.815035, lng: -97.363161, descripcion: "Un bello recuerdo.", tipo: "organica" },
  { id: 3, nombre: "Plaza Eden", lat: 19.824641, lng: -97.360441, descripcion: "Centro comercial.", tipo: "Nreciclables" },
  { id: 4, nombre: "Unidad PRI", lat: 19.934696, lng: -97.356518, descripcion: "Unidad PRI.", tipo: "inorganica" },
  { id: 5, nombre: "Museo del ferrocarril", lat: 19.804486, lng: -97.364958, descripcion: "Museo histórico.", tipo: "organica" },
  { id: 6, nombre: "Panteón", lat: 19.819500, lng: -97.355200, descripcion: "Panteón municipal.", tipo: "Nreciclables" },
  { id: 7, nombre: "Calle lerdo", lat: 19.818700, lng: -97.362500, descripcion: "Calle lerdo.", tipo: "organica" },
  { id: 8, nombre: "Parque del carmen", lat: 19.821247, lng: -97.357968, descripcion: "Parque del carmen.", tipo: "inorganica" },
  { id: 9, nombre: "Calle león guzmán", lat: 19.816500, lng: -97.359000, descripcion: "Calle león guzmán.", tipo: "Nreciclables" }
];

function trashIcon(color) {
  const svg = encodeURIComponent(`
    <svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'>
      <rect x="6" y="7" width="12" height="13" rx="2" fill="${color}" stroke="#000"/>
      <path d="M9 4h6v2H9z" fill="${color}" stroke="#000"/>
      <path d="M10 11v6" stroke="white" stroke-width="2"/>
      <path d="M14 11v6" stroke="white" stroke-width="2"/>
    </svg>
  `);

  return L.icon({
    iconUrl: `data:image/svg+xml;utf8,${svg}`,
    iconSize: [42, 42]
  });
}

function colorPorTipo(tipo) {
  return tipo === "organica" ? "#16a34a"
       : tipo === "Nreciclables" ? "#3c3939"
       : "#2b6cb0";
}

function truckIcon() {
  const svg = encodeURIComponent(`
    <svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'>
      <rect x="1" y="8" width="14" height="8" rx="2" fill="#22c55e" stroke="#000"/>
      <polygon points="15,8 20,8 22,12 22,16 15,16" fill="#4ade80" stroke="#000"/>
      <circle cx="7" cy="17" r="2" fill="black"/>
      <circle cx="18" cy="17" r="2" fill="black"/>
    </svg>
  `);

  return L.icon({
    iconUrl: `data:image/svg+xml;utf8,${svg}`,
    iconSize: [46, 46]
  });
}

const map = L.map("map").setView([19.816172, -97.359576], 14);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);

const markers = L.markerClusterGroup();
map.addLayer(markers);

const refs = new Map();

function agregarMarcador(l) {
  const marker = L.marker([l.lat, l.lng], {
    icon: trashIcon(colorPorTipo(l.tipo))
  })
    .bindPopup(`
      <strong>${l.nombre}</strong><br>
      ${l.descripcion}<br><br>
      <button onclick="abrirReporte('punto', ${l.id})"
      style="padding:6px 10px; background:#dc2626;color:white;border-radius:6px;cursor:pointer;">
        Reportar punto
      </button>
    `);

  markers.addLayer(marker);
  refs.set(l.id, marker);
}

lugares.forEach(agregarMarcador);

const camiones = [
  { id: "cam1", lat: 19.8179, lng: -97.3620 },
  { id: "cam2", lat: 19.8210, lng: -97.3580 },
  { id: "cam3", lat: 19.8135, lng: -97.3660 }
];

function agregarCamiones() {
  camiones.forEach(c => {
    L.marker([c.lat, c.lng], { icon: truckIcon() })
      .bindPopup(`
        🚛 <strong>Camión de basura</strong><br>
        Tiempo estimado: <b style="color:green">${Math.floor(Math.random()*10)+5} min</b><br><br>
        <button onclick="abrirReporte('camion', '${c.id}')"
        style="padding:6px 10px; background:#2563eb;color:white;border-radius:6px;cursor:pointer;">
          Reportar camión
        </button>
      `)
      .addTo(map);
  });
}

agregarCamiones();

const list = document.getElementById("locationsList");

function actualizarLista() {
  const q = document.getElementById("search").value.toLowerCase();
  list.innerHTML = "";

  lugares
    .filter(l => l.nombre.toLowerCase().includes(q))
    .forEach(l => {
      const item = document.createElement("div");
      item.classList.add("item");

      item.innerHTML = `
        <img src="${trashIcon(colorPorTipo(l.tipo)).options.iconUrl}">
        <div><strong>${l.nombre}</strong><br><small>${l.descripcion}</small></div>
      `;

      item.onclick = () => {
        map.setView([l.lat, l.lng], 17);
        refs.get(l.id).openPopup();
      };

      list.appendChild(item);
    });
}

actualizarLista();
document.getElementById("search").addEventListener("input", actualizarLista);

let reporteTipo = null;
let reporteID = null;

function abrirReporte(tipo, id) {
  reporteTipo = tipo;
  reporteID = id;

  if (tipo === "punto") {
    const lugar = lugares.find(l => l.id === id);
    document.getElementById("modalInfo").textContent =
      `Reporte del punto: ${lugar.nombre}`;
  } else {
    document.getElementById("modalInfo").textContent =
      `Reporte del camión ID: ${id}`;
  }

  document.getElementById("modalReporte").style.display = "flex";
}

window.abrirReporte = abrirReporte;

document.getElementById("btnCerrarModal").onclick = () =>
  (document.getElementById("modalReporte").style.display = "none");

document.getElementById("btnEnviarReporte").onclick = () => {
  const nombre = document.getElementById("reporteNombre").value;
  const texto = document.getElementById("reporteTexto").value;

  if (!nombre || !texto)
    return alert("Faltan datos.");

  console.log("Reporte enviado:", {
    tipo: reporteTipo,
    id: reporteID,
    nombre,
    texto
  });

  alert("¡Reporte enviado!");

  document.getElementById("modalReporte").style.display = "none";
  document.getElementById("reporteNombre").value = "";
  document.getElementById("reporteTexto").value = "";
};
