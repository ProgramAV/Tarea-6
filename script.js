const menuContainer = document.getElementById("menu");
const form = document.getElementById("formMenu");
const selectPadre = document.getElementById("padre");
const toggleBtn = document.getElementById("menuToggle");

let menuData = [];


fetch("menu.json")
  .then(res => res.json())
  .then(data => {
    menuData = data.menu;
    renderMenu();
    cargarOpcionesPadre();
  })
  .catch(err => console.error("Error cargando JSON:", err));


function renderMenu() {
  menuContainer.innerHTML = "";
  menuContainer.appendChild(crearMenu(menuData));
}


function crearMenu(items) {
  const ul = document.createElement("ul");

  items.forEach(item => {
    const li = document.createElement("li");

    const a = document.createElement("a");
    a.innerHTML = `${item.icono || ""} ${item.nombre}`;
    a.href = item.enlace || "#";

   
    a.addEventListener("click", (e) => {
      e.preventDefault();

      if (item.submenu) {
        li.classList.toggle("activo");
      } else if (item.enlace) {
        window.location.href = item.enlace;
      } else if (item.accion) {
        ejecutarAccion(item.accion);
      }
    });

    li.appendChild(a);

    
    const btnEliminar = document.createElement("button");
    btnEliminar.textContent = "❌";
    btnEliminar.onclick = () => eliminarItem(item.id);

    li.appendChild(btnEliminar);

  
    if (item.submenu) {
      li.appendChild(crearMenu(item.submenu));
    }

    ul.appendChild(li);
  });

  return ul;
}


function generarID() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

function esEnlaceValido(url) {
  if (!url) return true;

  try {
    new URL(url, window.location.origin);
    return true;
  } catch {
    return false;
  }
}


form.addEventListener("submit", e => {
  e.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const enlace = document.getElementById("enlace").value.trim();
  const icono = document.getElementById("icono").value.trim();
  const padreId = selectPadre.value;

  if (!nombre) {
    alert("El nombre es obligatorio");
    return;
  }

  if (!esEnlaceValido(enlace)) {
    alert("El enlace no es válido");
    return;
  }

  const nuevoItem = {
    id: generarID(),
    nombre,
    enlace,
    icono
  };

  if (padreId) {
    agregarASubmenu(menuData, padreId, nuevoItem);
  } else {
    menuData.push(nuevoItem);
  }

  renderMenu();
  cargarOpcionesPadre();
  form.reset();
});


function agregarASubmenu(items, id, nuevoItem) {
  items.forEach(item => {
    if (item.id == id) {
      if (!item.submenu) item.submenu = [];
      item.submenu.push(nuevoItem);
    } else if (item.submenu) {
      agregarASubmenu(item.submenu, id, nuevoItem);
    }
  });
}


function eliminarItem(id) {
  menuData = eliminarRecursivo(menuData, id);
  renderMenu();
  cargarOpcionesPadre();
}

function eliminarRecursivo(items, id) {
  return items
    .filter(item => item.id !== id)
    .map(item => {
      if (item.submenu) {
        item.submenu = eliminarRecursivo(item.submenu, id);
      }
      return item;
    });
}


function cargarOpcionesPadre() {
  selectPadre.innerHTML = `<option value="">Menú principal</option>`;

  function recorrer(items) {
    items.forEach(item => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = item.nombre;
      selectPadre.appendChild(option);

      if (item.submenu) recorrer(item.submenu);
    });
  }

  recorrer(menuData);
}


function ejecutarAccion(accion) {
  if (accion === "saludar") {
    alert("Hola 👋");
  }
}

toggleBtn.addEventListener("click", () => {
  menuContainer.classList.toggle("activo");
});
