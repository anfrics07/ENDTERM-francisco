// Funciones principales de HappyPaws

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

// Menú para móviles.
menuToggle.addEventListener("click", () => {
  const abierto = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", abierto);
});
mainNav.querySelectorAll("a").forEach((enlace) => {
  enlace.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Buscador sencillo por ciudad, mascota y servicio.
const searchForm = document.getElementById("searchForm");
const tarjetas = document.querySelectorAll(".caregiver-card");
const searchMessage = document.getElementById("searchMessage");
const emptyMessage = document.getElementById("emptyMessage");

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const ciudad = document.getElementById("locationInput").value.trim().toLowerCase();
  const mascota = document.getElementById("petSelect").value;
  const servicio = document.getElementById("serviceSelect").value;
  let encontrados = 0;

  tarjetas.forEach((tarjeta) => {
    const mascotas = tarjeta.dataset.pet.split(" ");
    const servicios = tarjeta.dataset.service.split(" ");
    const ciudades = tarjeta.dataset.city.toLowerCase();
    const coincideCiudad = ciudad === "" || ciudades.includes(ciudad);
    const coincideMascota = mascota === "todos" || mascotas.includes(mascota);
    const coincideServicio = servicio === "todos" || servicios.includes(servicio);
    const mostrar = coincideCiudad && coincideMascota && coincideServicio;

    tarjeta.hidden = !mostrar;
    if (mostrar) encontrados++;
  });

  emptyMessage.hidden = encontrados !== 0;
  searchMessage.textContent = `Hemos encontrado ${encontrados} cuidador(es).`;
  document.getElementById("cuidadores").scrollIntoView({ behavior: "smooth" });
});

// Ventana de información del cuidador.
const modal = document.getElementById("profileModal");
const modalTitle = document.getElementById("modalTitle");
const modalInfo = document.getElementById("modalInfo");
const modalClose = document.getElementById("modalClose");

document.querySelectorAll(".details-button").forEach((boton) => {
  boton.addEventListener("click", () => {
    modalTitle.textContent = boton.dataset.name;
    modalInfo.textContent = boton.dataset.info;
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
  });
});
function cerrarModal() {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
}
modalClose.addEventListener("click", cerrarModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) cerrarModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") cerrarModal();
});

// Consulta meteorológica con Open-Meteo. No necesita clave API.
const weatherForm = document.getElementById("weatherForm");
const weatherResult = document.getElementById("weatherResult");

weatherForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const ciudad = document.getElementById("weatherCity").value.trim();
  if (!ciudad) {
    weatherResult.textContent = "Escribe el nombre de una ciudad.";
    return;
  }

  weatherResult.textContent = "Consultando el tiempo...";
  try {
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ciudad)}&count=1&language=es&format=json`
    );
    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      weatherResult.textContent = "No hemos encontrado esa ciudad.";
      return;
    }

    const lugar = geoData.results[0];
    const tiempoResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lugar.latitude}&longitude=${lugar.longitude}&current=temperature_2m,precipitation,wind_speed_10m&timezone=auto`
    );
    const tiempoData = await tiempoResponse.json();
    const actual = tiempoData.current;
    weatherResult.textContent =
      `${lugar.name}: ${Math.round(actual.temperature_2m)} °C · ` +
      `Lluvia: ${actual.precipitation} mm · Viento: ${Math.round(actual.wind_speed_10m)} km/h.`;
  } catch (error) {
    weatherResult.textContent = "No se ha podido consultar el tiempo. Inténtalo más tarde.";
  }
});
