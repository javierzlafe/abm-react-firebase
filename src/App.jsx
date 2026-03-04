import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { 
  getFirestore, collection, addDoc, onSnapshot, 
  deleteDoc, doc, updateDoc, query, orderBy 
} from 'firebase/firestore';
import { Trash2, CheckCircle, Circle, Edit2 } from 'lucide-react';

const configuracionFirebase = {
  apiKey: "AIzaSyDn_d5kN_kn00K_u-pYa-QaiS6s-2coQSw",
  authDomain: "abm-data-b7bd1.firebaseapp.com",
  projectId: "abm-data-b7bd1",
  storageBucket: "abm-data-b7bd1.firebasestorage.app",
  messagingSenderId: "813770874143",
  appId: "1:813770874143:web:02ea59fb354c41906ba42a"
};

const app = initializeApp(configuracionFirebase);
const autenticacion = getAuth(app);
const baseDeDatos = getFirestore(app);

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [listaDeTareas, setListaDeTareas] = useState([]);
  const [textoTarea, setTextoTarea] = useState('');
  const [estaCargando, setEstaCargando] = useState(true);
  const [idTareaEnEdicion, setIdTareaEnEdicion] = useState(null);

  useEffect(() => {
    signInAnonymously(autenticacion);
    return onAuthStateChanged(autenticacion, (u) => {
      setUsuario(u);
      if (!u) setEstaCargando(false);
    });
  }, []);

  useEffect(() => {
    if (!usuario) return;
    const consulta = query(
      collection(baseDeDatos, 'tareas'),
      orderBy('fechaCreacion', 'desc')
    );

    const desuscribir = onSnapshot(consulta, (instantanea) => {
      setListaDeTareas(
        instantanea.docs.map(d => ({ id: d.id, ...d.data() }))
      );
      setEstaCargando(false);
    });

    return () => desuscribir();
  }, [usuario]);

  const enviarTarea = async (e) => {
    e.preventDefault();
    if (!textoTarea.trim()) return;

    if (idTareaEnEdicion) {
      await updateDoc(
        doc(baseDeDatos, 'tareas', idTareaEnEdicion),
        { descripcion: textoTarea }
      );
      setIdTareaEnEdicion(null);
    } else {
      await addDoc(collection(baseDeDatos, 'tareas'), {
        descripcion: textoTarea,
        completada: false,
        fechaCreacion: Date.now()
      });
    }

    setTextoTarea('');
  };

  const activarEdicion = (tarea) => {
    setTextoTarea(tarea.descripcion);
    setIdTareaEnEdicion(tarea.id);
  };

  if (estaCargando) {
    return <div style={estilos.pantalla}>Cargando aplicación...</div>;
  }

  return (
    <div style={estilos.pantalla}>
      <div style={estilos.tarjeta}>
        <h2 style={{ textAlign: 'center', color: '#333' }}>ABM TERMINADO</h2>

        <form onSubmit={enviarTarea} style={estilos.formulario}>
          <input
            style={{
              ...estilos.entrada,
              borderColor: idTareaEnEdicion ? '#f97316' : '#ddd'
            }}
            value={textoTarea}
            onChange={(e) => setTextoTarea(e.target.value)}
            placeholder={
              idTareaEnEdicion
                ? "modificando"
                : "que tarea queres agregar?"
            }
          />
          <button
            type="submit"
            style={{
              ...estilos.boton,
              backgroundColor: idTareaEnEdicion? 'red' : 'green'
            }}
          >
            {idTareaEnEdicion ? 'modificar' : 'agregar'}
          </button>
        </form>

        <div style={estilos.contenedorLista}>
          {listaDeTareas.map(tarea => (
            <div key={tarea.id} style={estilos.itemTarea}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flex: 1
                }}
              >
                <div
                  onClick={() =>
                    updateDoc(
                      doc(baseDeDatos, 'tareas', tarea.id),
                      { completada: !tarea.completada }
                    )
                  }
                  style={{ cursor: 'pointer' }}
                >
                  {tarea.completada
                    ? <CheckCircle color="green" size={20} />
                    : <Circle color="#ccc" size={20} />}
                </div>

                <span
                  style={{
                    marginLeft: '10px',
                    textDecoration: tarea.completada
                      ? 'line-through'
                      : 'none',
                    color: tarea.completada
                      ? '#aaa'
                      : '#333'
                  }}
                >
                  {tarea.descripcion}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <Edit2
                  size={18}
                  color="#f97316"
                  style={{ cursor: 'pointer' }}
                  onClick={() => activarEdicion(tarea)}
                />
                <Trash2
                  size={18}
                  color="#ff4d4d"
                  style={{ cursor: 'pointer' }}
                  onClick={() =>
                    deleteDoc(
                      doc(baseDeDatos, 'tareas', tarea.id)
                    )
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const estilos = {
  pantalla: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100vw',
    height: '100vh',
    position: 'fixed',
    top: 0,
    left: 0,
    backgroundColor: '#f5f7fa',
    fontFamily: 'sans-serif'
  },
  tarjeta: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '20px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
    width: '90%',
    maxWidth: '400px'
  },
  formulario: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px'
  },
  entrada: {
    flex: 1,
    padding: '12px',
    borderRadius: '10px',
    border: '2px solid',
    fontSize: '16px',
    outline: 'none',
    transition: '0.3s'
  },
  boton: {
    padding: '0 20px',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '20px',
    cursor: 'pointer',
    transition: '0.3s'
  },
  contenedorLista: {
    maxHeight: '350px',
    overflowY: 'auto'
  },
  itemTarea: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 0',
    borderBottom: '1px solid #f0f0f0'
  }
};