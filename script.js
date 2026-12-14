import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, updateDoc, query, where } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

// PEGA AQUÍ TU CONFIGURACIÓN DE FIREBASE
const firebaseConfig = {
  apiKey: "AIzaSyDmFZ9g9PJSD8oNbgFouaYmZV78DRL9sxA",
  authDomain: "tareas-web-76e9c.firebaseapp.com",
  projectId: "tareas-web-76e9c",
  storageBucket: "tareas-web-76e9c.firebasestorage.app",
  messagingSenderId: "333840034502",
  appId: "1:333840034502:web:6c55adf9bb53ece07285c7",
  measurementId: "G-LE4CCZK0BR"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Referencias del DOM
const authContainer = document.getElementById('auth-container');
const appContainer = document.getElementById('app-container');
const emailInput = document.getElementById('email-input');
const passwordInput = document.getElementById('password-input');
const inputBox = document.getElementById('input-box');
const listContainer = document.getElementById('list-container');

let currentUser = null;

// 1. Registrar nuevo usuario
document.getElementById('register-btn').addEventListener('click', async () => {
    try {
        await createUserWithEmailAndPassword(auth, emailInput.value, passwordInput.value);
    } catch (error) {
        alert("Error al registrar: " + error.message);
    }
});

// 2. Iniciar sesión
document.getElementById('login-btn').addEventListener('click', async () => {
    try {
        await signInWithEmailAndPassword(auth, emailInput.value, passwordInput.value);
    } catch (error) {
        alert("Usuario o contraseña incorrectos");
    }
});

// 3. Cerrar sesión
document.getElementById('logout-btn').addEventListener('click', () => signOut(auth));

// 4. Detectar si el usuario ya inició sesión
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        authContainer.style.display = 'none';
        appContainer.style.display = 'block';
        loadTasks();
    } else {
        currentUser = null;
        authContainer.style.display = 'block';
        appContainer.style.display = 'none';
        listContainer.innerHTML = '';
    }
});

// 5. Cargar tareas desde la base de datos del usuario
async function loadTasks() {
    listContainer.innerHTML = '';
    const q = query(collection(db, "tareas"), where("uid", "==", currentUser.uid));
    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((documento) => {
        renderTask(documento.id, documento.data().texto, documento.data().completada);
    });
}

// 6. Agregar nueva tarea a Firestore
document.getElementById('add-btn').addEventListener('click', async () => {
    const taskText = inputBox.value.trim();
    if (!taskText) return alert('DEBES DE ESCRIBIR ALGO!');
    
    const docRef = await addDoc(collection(db, "tareas"), {
        uid: currentUser.uid,
        texto: taskText,
        completada: false
    });
    renderTask(docRef.id, taskText, false);
    inputBox.value = '';
});

// Dibujar tarea en pantalla y manejar completar/borrar en la nube
function renderTask(id, texto, completada) {
    const li = document.createElement('li');
    li.textContent = texto;
    if (completada) li.classList.add('checked');

    li.addEventListener('click', async (e) => {
        if (e.target.tagName === 'LI') {
            li.classList.toggle('checked');
            await updateDoc(doc(db, "tareas", id), { completada: li.classList.contains('checked') });
        }
    });

    const span = document.createElement('span');
    span.textContent = '\u00d7';
    span.classList.add('delete-btn');
    span.addEventListener('click', async () => {
        await deleteDoc(doc(db, "tareas", id));
        li.remove();
    });

    li.appendChild(span);
    listContainer.appendChild(li);
}