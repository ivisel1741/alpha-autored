// ================================
// VARIABLES GLOBALES
// ================================
const API = "../../Api/";

let editando = false;
let idEquipoEditar = null;
let equipos = [];

document.addEventListener("DOMContentLoaded", () => {

    cargarEquipos();

    document
        .getElementById("form-equipo")
        .addEventListener("submit", guardarEquipo);

    document
        .getElementById("buscador-equipos")
        .addEventListener("keyup", buscarEquipos);

});


//============================================
// CARGAR EQUIPOS
//============================================
//============================================
// CARGAR EQUIPOS
//============================================
async function cargarEquipos() {
    try {
        const response = await fetch(API + "get_equipos.php");
        const data = await response.json();

        // Validamos si PHP nos devolvió el objeto de error
        if (data.status === "error") {
            throw new Error(data.message);
        }

        equipos = data;
        pintarTabla(data);

    } catch (error) {
        console.error("Error al cargar equipos:", error);
        
        document.getElementById("tabla-equipos").innerHTML = `
        <tr>
            <td colspan="7" style="text-align:center; color: var(--rojo-principal); font-weight: bold;">
                Error al conectar con la base de datos: ${error.message}
            </td>
        </tr>`;
    }
}


//============================================
// PINTAR TABLA
//============================================
function pintarTabla(lista){

    const tbody = document.getElementById("tabla-equipos");

    tbody.innerHTML="";

    if(lista.length===0){

        tbody.innerHTML=`
        <tr>
            <td colspan="7" style="text-align:center">
                No existen equipos registrados.
            </td>
        </tr>`;

        return;

    }


    lista.forEach(equipo=>{

        let claseEstado="estado-mantenimiento";

        if(equipo.estado==="Activo")
            claseEstado="estado-activo";

        if(equipo.estado==="Inactivo")
            claseEstado="estado-inactivo";


        tbody.innerHTML+=`

        <tr>

            <td><b>${equipo.nombre_equipo}</b></td>

            <td>${equipo.tipo_equipo}</td>

            <td>${equipo.direccion_ip}</td>

            <td>${equipo.mac_address}</td>

            <td>${equipo.ubicacion}</td>

            <td>

                <span class="estado-badge ${claseEstado}">
                    ${equipo.estado}
                </span>

            </td>

            <td>

                <button
                    class="btn-accion edit"
                    onclick="editarEquipo(${equipo.id_equipo})">

                    ✏️

                </button>

                <button
                    class="btn-accion delete"
                    onclick="eliminarEquipo(${equipo.id_equipo})">

                    🗑️

                </button>

            </td>

        </tr>

        `;

    });

}



//============================================
// GUARDAR O ACTUALIZAR
//============================================
async function guardarEquipo(e){

    e.preventDefault();

    const equipo={

        nombre_equipo:document.getElementById("nombre_equipo").value,

        tipo_equipo:document.getElementById("tipo_equipo").value,

        direccion_ip:document.getElementById("direccion_ip").value,

        mac_address:document.getElementById("mac_address").value,

        ubicacion:document.getElementById("ubicacion").value,

        estado:document.getElementById("estado").value

    };



    let url=API+"guardar_equipo.php";

    if(editando){

        equipo.id_equipo=idEquipoEditar;

        url=API+"actualizar_equipo.php";

    }



    try{

        const response=await fetch(url,{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify(equipo)

        });


        const data=await response.json();

        if(data.status==="success"){

            cerrarModal();

            cargarEquipos();

        }else{

            alert(data.message);

        }

    }catch(error){

        console.log(error);

    }

}



//============================================
// EDITAR
//============================================
function editarEquipo(id){

    const equipo=equipos.find(x=>x.id_equipo==id);

    if(!equipo)
        return;


    editando=true;

    idEquipoEditar=id;

    document.getElementById("modal-titulo").innerHTML="Editar Equipo";

    document.getElementById("nombre_equipo").value=equipo.nombre_equipo;

    document.getElementById("tipo_equipo").value=equipo.tipo_equipo;

    document.getElementById("direccion_ip").value=equipo.direccion_ip;

    document.getElementById("mac_address").value=equipo.mac_address;

    document.getElementById("ubicacion").value=equipo.ubicacion;

    document.getElementById("estado").value=equipo.estado;

    document
        .getElementById("modal-equipo")
        .classList
        .add("active");

}



//============================================
// ELIMINAR
//============================================
async function eliminarEquipo(id){

    if(!confirm("¿Desea eliminar este equipo?"))
        return;


    try{

        const response=await fetch(API+"eliminar_equipo.php",{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                id_equipo:id

            })

        });


        const data=await response.json();

        if(data.status==="success"){

            cargarEquipos();

        }else{

            alert(data.message);

        }

    }catch(error){

        console.log(error);

    }

}



//============================================
// BUSCADOR
//============================================
function buscarEquipos(){

    const texto=this.value.toLowerCase();

    const resultado=equipos.filter(e=>{

        return(

            e.nombre_equipo.toLowerCase().includes(texto)

            ||

            e.tipo_equipo.toLowerCase().includes(texto)

            ||

            e.direccion_ip.toLowerCase().includes(texto)

            ||

            e.mac_address.toLowerCase().includes(texto)

            ||

            e.ubicacion.toLowerCase().includes(texto)

        );

    });

    pintarTabla(resultado);

}



//============================================
// MODAL
//============================================
function abrirModal(){

    editando=false;

    idEquipoEditar=null;

    document.getElementById("form-equipo").reset();

    document.getElementById("modal-titulo").innerHTML="Registrar Nuevo Equipo";

    document
        .getElementById("modal-equipo")
        .classList
        .add("active");

}



function cerrarModal(){

    document
        .getElementById("modal-equipo")
        .classList
        .remove("active");

}