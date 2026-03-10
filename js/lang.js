let currentLanguage = 'en';
const langText = {

    nombre: "podria por favor", 
    numero: 30,
    es: {
        title: "Mis Notas",
        loggedInButton: "Cerrar sesión",
        loggedoutButton: "Inicia sesión con Google",
        saveButton: "Añadir Nota",
        cancelButton: "Cancelar",
        createTask: "+ Crear nueva tarea",
        namePlaceholder: "Título de la nota...",
        notePlaceholder: "Contenido...",
        columnTodo: "Por Hacer",
        columnInProgress: "En Proceso",
        columnDone: "Terminado",
        pleaseLogin: "Por favor inicie sesión para ver sus notas.",
        noteLogin: "Utilice su cuenta de Google para acceder de forma segura a sus notas.",
        saveErrorLogin: "Por favor inicia sesión para guardar una nota.",
        emptyFields: "El título y el contenido no pueden estar vacíos.",
        noteSaved: "¡Nota Guardada!",
        updateError: "Error al guardar los cambios.",
        confirmDeleteTitle: "Confirmar Borrado",
        confirmDelete: "¿Estás seguro de que quieres borrar esta nota?",
        editButton: "Editar",
        saveModalButton: "Guardar",
        deleteButton: "Borrar"
    },
    en: {
        title: "My Notes",
        loggedInButton: "Logout",
        loggedoutButton: "Login with Google",
        saveButton: "Add Note",
        cancelButton: "Cancel",
        createTask: "+ Create new task",
        namePlaceholder: "Name of the note...",
        notePlaceholder: "Content...",
        columnTodo: "To Do",
        columnInProgress: "In Progress",
        columnDone: "Done",
        pleaseLogin: "Please log in to view your notes.",
        noteLogin: "Use your Google account to securely access your notes.",
        saveErrorLogin: "Please log in to save a note.",
        emptyFields: "Name and Note cannot be empty.",
        noteSaved: "Note Saved!",
        updateError: "Error saving changes.",
        confirmDeleteTitle: "Confirm Deletion",
        confirmDelete: "Are you sure you want to delete this note?",
        editButton: "Edit",
        saveModalButton: "Save",
        deleteButton: "Delete"
    }
};

function changeLang(language) {
    const texts = langText[language];
    if (!texts) {
        console.error("Idioma no encontrado:", language);
        return;
    }
    currentLanguage = language; 
    const titleElement = document.querySelector(".logo-svg text");
    const loginButton = document.getElementById("login-button");
    const saveButton = document.getElementById("button");
    const cancelNoteButton = document.getElementById("cancel-note-button");
    const addNoteButton = document.getElementById("add-note-btn-todo");
    const nameInput = document.getElementById("name");
    const noteInput = document.getElementById("note");
    const todoTitle = document.querySelector("#list-todo .list-title");
    const progressTitle = document.querySelector("#list-progress .list-title");
    const doneTitle = document.querySelector("#list-done .list-title");
    const loginPromptH2 = document.querySelector(".login-prompt h2");
    const loginPromptP = document.querySelector(".login-prompt p");
    const user = window.firebaseTools ? window.firebaseTools.auth.currentUser : null;
    if (titleElement) titleElement.textContent = texts.title;
    if (loginButton) loginButton.textContent = user ? texts.loggedInButton : texts.loggedoutButton;
    if (saveButton) saveButton.textContent = texts.saveButton;
    if (cancelNoteButton) cancelNoteButton.textContent = texts.cancelButton;
    if (addNoteButton) addNoteButton.textContent = texts.createTask;
    if (nameInput) nameInput.placeholder = texts.namePlaceholder;
    if (noteInput) noteInput.placeholder = texts.notePlaceholder;
    if (todoTitle) todoTitle.textContent = texts.columnTodo;
    if (progressTitle) progressTitle.textContent = texts.columnInProgress;
    if (doneTitle) doneTitle.textContent = texts.columnDone;
    if (loginPromptH2) loginPromptH2.textContent = texts.pleaseLogin;
    if (loginPromptP) loginPromptP.textContent = texts.noteLogin;
}
