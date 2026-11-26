const make = (tag, className, value) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value) element.textContent = value;
  return element;
};

const viewer = document.querySelector("#visor");
const viewerMedia = document.querySelector("#visor-media");
const zoom = document.querySelector("#ampliacion");
const zoomMedia = document.querySelector("#ampliacion-media");

const isVideo = (file) => /\.mp4$/i.test(file);
const mediaUrl = (area, folder, file) =>
  ["media", area, folder, file].filter(Boolean).flatMap((part) => part.split("/")).map(encodeURIComponent).join("/");

function openMedia(item) {
  const label = item.title;
  zoom.querySelector("#ampliacion-title").textContent = label;
  if (!isVideo(item.file)) {
    const img = make("img");
    img.src = item.url;
    img.alt = label;
    zoomMedia.replaceChildren(img);
  } else {
    const video = make("video");
    video.controls = true;
    video.playsInline = true;
    video.src = item.url;
    const link = make("a", "button", "Descargar vídeo");
    link.href = item.url;
    link.download = item.file;
    zoomMedia.replaceChildren(video, link);
  }
  zoom.showModal();
}

if (viewer && zoom) {
  viewer.querySelector("#cerrar").onclick = () => viewer.close();
  zoom.querySelector("#cerrar-ampliacion").onclick = () => zoom.close();
  for (const [dialog, media] of [[viewer, viewerMedia], [zoom, zoomMedia]]) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener("close", () => { if (!dialog.open) media.replaceChildren(); });
  }
}

function mediaTile(item, videoNumber) {
  const label = item.title;
  const video = isVideo(item.file);
  const tile = make("button", video ? "media-tile video-tile" : "media-tile");
  tile.type = "button";
  tile.setAttribute("aria-label", video ? `Ver vídeo ${videoNumber}: ${label}` : `Ampliar foto: ${label}`);
  const img = make("img");
  img.src = video ? item.url.replace(/\.mp4$/i, ".poster.jpg") : item.url;
  img.alt = "";
  img.decoding = "async";
  const preview = make("span", "media-preview");
  preview.append(img);
  if (video) {
    const icon = make("span", "play-icon", "▶");
    icon.setAttribute("aria-hidden", "true");
    preview.append(icon);
  }
  tile.append(preview, make("span", "asset-caption", video ? `Vídeo ${videoNumber} · ${label}` : label));
  tile.onclick = () => openMedia(item);
  return tile;
}

function projectCard(project, area, category = "") {
  const card = make("article", "card");
  const gallery = project.archivos.map((path) => {
    const file = path.split("/").at(-1);
    return { file, title: nombresDeMedios[file], url: mediaUrl(area, project.carpeta ?? category, path) };
  });
  const cover = make("button", "cover");
  cover.type = "button";
  cover.setAttribute("aria-label", `Ver ficha y galería de ${project.nombre}`);
  const img = make("img");
  img.src = gallery[0].url;
  img.alt = "";
  img.loading = "lazy";
  img.decoding = "async";
  const caption = make("span", "tile-caption");
  caption.append(make("span", "tile-title", project.nombre), make("span", "tile-tech", project.tecnica));
  cover.append(img, caption);
  const info = make("div", "project-detail");
  info.append(make("p", "label", project.tecnica), make("p", "description", project.descripcion));
  if (project.aportacion) {
    info.append(make("p", "label contribution", "MI APORTACIÓN"), make("p", "description", project.aportacion));
  }
  if (project.url) {
    const link = make("a", "official", "Web oficial del proyecto");
    link.href = project.url;
    link.target = "_blank";
    link.rel = "noopener";
    info.append(link);
  }
  cover.onclick = () => {
    viewer.querySelector("#visor-title").textContent = project.nombre;
    viewer.querySelector("#visor-info").replaceChildren(info);
    viewer.classList.toggle("work-view", area === "laboral");
    const tiles = [];
    let videoNumber = 0;
    for (const item of gallery) {
      if (isVideo(item.file)) videoNumber += 1;
      tiles.push(mediaTile(item, videoNumber));
    }
    viewerMedia.replaceChildren(...tiles);
    viewer.showModal();
    viewer.scrollTop = 0;
  };
  card.append(cover);
  return card;
}

const categoryNav = document.querySelector("#categorias");
const personalList = document.querySelector("#personal-list");
if (categoryNav && personalList) {
  personal.forEach(({ categoria, proyectos }, index) => {
    const id = `categoria-${index}`;
    const link = make("a", "", categoria);
    link.href = `#${id}`;
    categoryNav.append(link);
    const group = make("section", "group");
    group.id = id;
    group.append(make("h3", "group-title", categoria));
    if (proyectos.length) {
      const grid = make("div", "grid");
      grid.append(...proyectos.map((project) => projectCard(project, "personal", categoria)));
      group.append(grid);
    } else {
      group.append(make("p", "empty", "Material del proyecto pendiente."));
    }
    personalList.append(group);
  });
}

document.querySelector("#laboral-list")?.append(...laboral.map((project) => projectCard(project, "laboral")));

const heroLabel = document.querySelector(".hero .label");
if (heroLabel && contacto.nombre) {
  heroLabel.textContent = contacto.nombre;
}

const contactList = make("dl", "contact-list");
const contactRows = [
  ["Nombre", contacto.nombre],
  ["Correo electrónico", contacto.correo, `mailto:${contacto.correo}`],
  ["Teléfono", contacto.telefono, `tel:${contacto.telefono.replace(/\s/g, "")}`],
  ["Ubicación", contacto.ubicacion],
  ["LinkedIn", contacto.linkedin && "Ver perfil", contacto.linkedin]
];
for (const [label, value, url] of contactRows) {
  if (!value) continue;
  const row = make("div", "contact-row");
  const detail = make("dd", "");
  if (url) {
    const link = make("a", "", value);
    link.href = url;
    detail.append(link);
  } else detail.textContent = value;
  row.append(make("dt", "", label), detail);
  contactList.append(row);
}
document.querySelector("#contact-details")?.append(contactList);

const deepLink = location.hash.slice(1);
const legacyPages = new Map([["personal", "personal.html"], ["laboral", "laboral.html"], ["contacto", "contacto.html"]]);
if (deepLink.startsWith("categoria-")) {
  if (personalList) document.getElementById(deepLink)?.scrollIntoView({ behavior: "instant" });
  else if (heroLabel) location.replace("personal.html" + location.hash);
} else if (heroLabel && legacyPages.has(deepLink)) {
  location.replace(legacyPages.get(deepLink));
}
