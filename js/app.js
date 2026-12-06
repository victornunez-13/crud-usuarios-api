const url = "https://jsonplaceholder.typicode.com/users";

// Referencias originales del DOM
const boton = document.querySelector("#btnCargar");
const contenedor = document.querySelector("#usuarios");
const botonBuscar = document.querySelector("#btnBuscar");
const input = document.querySelector("#idUsuario");
const botonLimpiar = document.querySelector("#btnLimpiar");
const totalUsuarios = document.querySelector("#totalUsuarios");
let cargaBusqueda = document.querySelector("#loader");

// Referencias del formulario CRUD
const formUsuario = document.querySelector("#formUsuario");
const tituloFormulario = document.querySelector("#tituloFormulario");
const editId = document.querySelector("#editId");
const inputNombre = document.querySelector("#nombre");
const inputEmail = document.querySelector("#email");
const inputTelefono = document.querySelector("#telefono");
const inputCiudad = document.querySelector("#ciudad");
const inputSitioWeb = document.querySelector("#sitioWeb");
const btnGuardar = document.querySelector("#btnGuardar");
const btnCancelarEdicion = document.querySelector("#btnCancelarEdicion");

// Estado en pantalla y estado simulado (para compensar que JSONPlaceholder no persiste cambios)
let listaUsuarios = [];
let creadosLocalmente = [];      // Guarda usuarios creados con POST (ID > 10)
let editadosLocalmente = {};     // Guarda cambios hechos con PUT { id: usuarioEditado }
let eliminadosLocalmente = [];   // Guarda IDs eliminados con DELETE

boton.addEventListener("click", cargarUsuarios);
botonLimpiar.addEventListener("click", limpiarId);
botonBuscar.addEventListener("click", buscar);
formUsuario.addEventListener("submit", guardarUsuario);
btnCancelarEdicion.addEventListener("click", cancelarEdicion);

// Único notificador visual usando #loader
function notificar(texto, tipo = "") {
    cargaBusqueda.textContent = texto;
    cargaBusqueda.className = tipo; // "exito", "error" o ""
}

// Aplica nuestras ediciones y eliminaciones simuladas sobre cualquier dato que venga de la API
function aplicarCambiosSimulados(usuariosApi) {
    return usuariosApi
        .filter(u => !eliminadosLocalmente.includes(u.id))
        .map(u => editadosLocalmente[u.id] ? { ...u, ...editadosLocalmente[u.id] } : u);
}

// Renderiza las tarjetas en el DOM
function renderizarUsuarios(datos) {
    listaUsuarios = datos;
    contenedor.innerHTML = "";
    totalUsuarios.textContent = `Total de usuarios: ${datos.length}`;

    datos.forEach(usuario => {
        const tarjeta = document.createElement("article");
        tarjeta.innerHTML = `
            <h2>${usuario.name}</h2>
            <p><strong>ID:</strong> ${usuario.id}</p>
            <p><strong>Usuario:</strong> ${usuario.username}</p>
            <p><strong>Email:</strong> ${usuario.email}</p>
            <p><strong>Teléfono:</strong> ${usuario.phone}</p>
            <p><strong>Ciudad:</strong> ${usuario.address?.city || "Sin ciudad"}</p>
            <a href="https://${usuario.website}"
               target="_blank"
               rel="noopener noreferrer">
               Visitar sitio
            </a>
            <div class="acciones">
                <button type="button" onclick="prepararEdicion(${usuario.id})">Editar</button>
                <button type="button" onclick="eliminarUsuario(${usuario.id})">Eliminar</button>
            </div>
        `;
        contenedor.appendChild(tarjeta);
    });
}

// =========================================================================
// 1. OPERACIÓN READ (Consultar todos - GET)
// =========================================================================
function cargarUsuarios() {
    notificar("Cargando usuarios...");

    fetch(url)
        .then(respuesta => {
            if (!respuesta.ok) {
                throw new Error("Error HTTP: " + respuesta.status);
            }
            return respuesta.json();
        })
        .then(datos => {
            const apiSincronizada = aplicarCambiosSimulados(datos);
            const combinados = [...creadosLocalmente, ...apiSincronizada];
            renderizarUsuarios(combinados);
            notificar("Usuarios cargados correctamente.", "exito");
        })
        .catch(error => {
            console.error("Error al consumir la API:", error);
            contenedor.innerHTML = "";
            notificar("No fue posible cargar los usuarios.", "error");
        });
}

// =========================================================================
// 1.1 OPERACIÓN READ (Consultar por ID - GET)
// =========================================================================
function buscar() {
    const dir = Number(input.value);
    if (!dir || dir <= 0) {
        contenedor.innerHTML = "";
        totalUsuarios.textContent = "Total de usuarios: 0";
        notificar("ID fuera de rango. Ingrese un número mayor a 0.", "error");
        return;
    }

    // Si fue eliminado previamente, avisamos que ya no existe
    if (eliminadosLocalmente.includes(dir)) {
        contenedor.innerHTML = "";
        totalUsuarios.textContent = "Total de usuarios: 0";
        notificar(`El usuario con ID ${dir} fue eliminado.`, "error");
        return;
    }

    // Si es un usuario creado localmente (ID > 10), lo buscamos en creadosLocalmente
    if (dir > 10) {
        const usuarioLocal = creadosLocalmente.find(u => u.id === dir);
        if (usuarioLocal) {
            renderizarUsuarios([usuarioLocal]);
            notificar(`Usuario con ID ${dir} encontrado.`, "exito");
        } else {
            contenedor.innerHTML = "";
            totalUsuarios.textContent = "Total de usuarios: 0";
            notificar(`No se encontró el usuario con ID ${dir}.`, "error");
        }
        return;
    }

    // Si es ID del 1 al 10, consultamos con GET a la API y aplicamos si fue editado
    const urlDir = `${url}/${dir}`;
    notificar("Cargando usuario...");

    fetch(urlDir)
        .then(respuesta => {
            if (!respuesta.ok) {
                throw new Error("Error HTTP: " + respuesta.status);
            }
            return respuesta.json();
        })
        .then(usuario => {
            const usuarioFinal = editadosLocalmente[usuario.id]
                ? { ...usuario, ...editadosLocalmente[usuario.id] }
                : usuario;

            renderizarUsuarios([usuarioFinal]);
            notificar(`Usuario con ID ${dir} encontrado.`, "exito");
        })
        .catch(error => {
            contenedor.innerHTML = "";
            totalUsuarios.textContent = "Total de usuarios: 0";
            console.error("Error al consumir la API:", error);
            notificar("No se encontró el usuario solicitado.", "error");
        });
}

function limpiarId() {
    input.value = "";
    contenedor.innerHTML = "";
    notificar("");
    listaUsuarios = [];
    totalUsuarios.textContent = "Total de usuarios: 0";
}

// =========================================================================
// 2 y 3. OPERACIONES CREATE (POST) Y UPDATE (PUT)
// =========================================================================
function guardarUsuario(evento) {
    evento.preventDefault();

    const nombreIngresado = inputNombre.value.trim();

    const datosUsuario = {
        name: nombreIngresado,
        username: nombreIngresado,
        email: inputEmail.value.trim(),
        phone: inputTelefono.value.trim(),
        address: { city: inputCiudad.value.trim() },
        website: inputSitioWeb.value.trim()
    };

    const idAEditar = Number(editId.value);

    if (idAEditar) {
        // -----------------------------------------------------------------
        // 3. OPERACIÓN UPDATE (Actualizar - PUT)
        // -----------------------------------------------------------------
        const usuarioActualizadoLocal = { id: idAEditar, ...datosUsuario };

        // Caso A: Es un usuario creado localmente (ID > 10)
        if (idAEditar > 10) {
            creadosLocalmente = creadosLocalmente.map(u =>
                u.id === idAEditar ? usuarioActualizadoLocal : u
            );
            const nuevaLista = listaUsuarios.map(u =>
                u.id === idAEditar ? usuarioActualizadoLocal : u
            );
            renderizarUsuarios(nuevaLista);
            notificar(`Usuario ID ${idAEditar} actualizado correctamente.`, "exito");
            cancelarEdicion();
            return;
        }

        // Caso B: Es un usuario original de la API (ID 1 al 10) -> Petición PUT real
        fetch(`${url}/${idAEditar}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json; charset=UTF-8"
            },
            body: JSON.stringify(usuarioActualizadoLocal)
        })
            .then(respuesta => {
                if (!respuesta.ok) {
                    throw new Error("Error HTTP: " + respuesta.status);
                }
                return respuesta.json();
            })
            .then(usuarioRespuesta => {
                // Guardamos la edición para que se mantenga al buscar por ID o recargar lista
                editadosLocalmente[idAEditar] = usuarioRespuesta;

                const nuevaLista = listaUsuarios.map(u =>
                    u.id === idAEditar ? { ...u, ...usuarioRespuesta } : u
                );
                renderizarUsuarios(nuevaLista);
                notificar(`Usuario ID ${idAEditar} actualizado correctamente (PUT).`, "exito");
                cancelarEdicion();
            })
            .catch(error => {
                console.error("Error en PUT:", error);
                notificar("Error al actualizar el usuario.", "error");
            });

    } else {
        // -----------------------------------------------------------------
        // 2. OPERACIÓN CREATE (Crear - POST)
        // -----------------------------------------------------------------
        fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json; charset=UTF-8"
            },
            body: JSON.stringify(datosUsuario)
        })
            .then(respuesta => {
                if (!respuesta.ok) {
                    throw new Error("Error HTTP: " + respuesta.status);
                }
                return respuesta.json();
            })
            .then(nuevoUsuario => {
                // Generamos ID correlativo mayor a 10 para no chocar con los 10 de la API
                const maxId = creadosLocalmente.reduce((max, u) => Math.max(max, u.id), 10);
                nuevoUsuario.id = maxId + 1;

                creadosLocalmente.unshift(nuevoUsuario);
                renderizarUsuarios([nuevoUsuario, ...listaUsuarios]);
                formUsuario.reset();
                notificar(`Usuario "${nuevoUsuario.name}" creado correctamente (POST).`, "exito");
            })
            .catch(error => {
                console.error("Error en POST:", error);
                notificar("Error al crear el usuario.", "error");
            });
    }
}

function prepararEdicion(id) {
    const usuario = listaUsuarios.find(u => u.id === id);
    if (!usuario) return;

    editId.value = usuario.id;
    inputNombre.value = usuario.name;
    inputEmail.value = usuario.email;
    inputTelefono.value = usuario.phone;
    inputCiudad.value = usuario.address?.city || "";
    inputSitioWeb.value = usuario.website;

    tituloFormulario.textContent = `Editando Usuario (ID: ${usuario.id})`;
    btnGuardar.textContent = "Actualizar usuario";
    btnCancelarEdicion.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function cancelarEdicion() {
    editId.value = "";
    formUsuario.reset();
    tituloFormulario.textContent = "Nuevo Usuario";
    btnGuardar.textContent = "Guardar usuario";
    btnCancelarEdicion.hidden = true;
}

// =========================================================================
// 4. OPERACIÓN DELETE (Eliminar - DELETE)
// =========================================================================
function eliminarUsuario(id) {
    if (!confirm(`¿Seguro que deseas eliminar al usuario con ID ${id}?`)) {
        return;
    }

    // Si es un usuario creado localmente (ID > 10), lo quitamos directo sin llamar a la API
    if (id > 10) {
        creadosLocalmente = creadosLocalmente.filter(u => u.id !== id);
        renderizarUsuarios(listaUsuarios.filter(u => u.id !== id));
        notificar(`Usuario ID ${id} eliminado correctamente.`, "exito");
        return;
    }

    // Si es ID 1 al 10, ejecutamos petición DELETE real a la API
    fetch(`${url}/${id}`, {
        method: "DELETE"
    })
        .then(respuesta => {
            if (!respuesta.ok) {
                throw new Error("Error HTTP: " + respuesta.status);
            }
            eliminadosLocalmente.push(id);
            delete editadosLocalmente[id];
            renderizarUsuarios(listaUsuarios.filter(u => u.id !== id));
            notificar(`Usuario ID ${id} eliminado correctamente (DELETE).`, "exito");
        })
        .catch(error => {
            console.error("Error en DELETE:", error);
            notificar("Error al eliminar el usuario.", "error");
        });
}
