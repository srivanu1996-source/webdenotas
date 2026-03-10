const db = window.db;
const { 
    collection, addDoc, onSnapshot, doc, deleteDoc, updateDoc, query, orderBy, serverTimestamp, where,
    auth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut 
} = window.firebaseTools;

const loginButton = document.getElementById("login-button");
const noteModalOverlay = document.getElementById("note-modal-overlay");
const modalTitle = document.getElementById("modal-title");
const modalContentText = document.getElementById("modal-content-text");
const modalCloseButton = document.getElementById("modal-close-button");
const modalEditButton = document.getElementById("modal-edit-button");

const provider = new GoogleAuthProvider();

loginButton.addEventListener("click", () => {
    const user = auth.currentUser;
    if (user) {
        signOut(auth);
    } else {
        signInWithPopup(auth, provider);
    }
});

onAuthStateChanged(auth, user => {
    const boardContainer = document.querySelector('.board-container'); 

    if (user) {
        boardContainer.innerHTML = `
            <div class="note-list" id="list-todo">
                <h2 class="list-title" data-lang-key="columnTodo">To Do</h2>
                <div class="cards-container" id="cards-todo"></div>
                <div class="container new-note-form">
                    <input id="name" type="text" name="name" data-lang-placeholder="namePlaceholder">
                    <textarea id="note" type="text" name="note" data-lang-placeholder="notePlaceholder" rows="3"></textarea>
                    <div class="form-buttons">
                        <button id="button" data-lang-key="saveButton">Añadir Nota</button>
                        <button type="button" id="cancel-note-button" class="cancel-btn" data-lang-key="cancelButton">Cancelar</button>
                    </div>
                </div>
                <button class="add-note-btn" id="add-note-btn-todo" data-lang-key="createTask">+ Crear nueva tarea</button>
            </div>
            <div class="note-list" id="list-progress">
                <h2 class="list-title" data-lang-key="columnInProgress">In Progress</h2>
                <div class="cards-container" id="cards-progress"></div>
            </div>
            <div class="note-list" id="list-done">
                <h2 class="list-title" data-lang-key="columnDone">Done</h2>
                <div class="cards-container" id="cards-done"></div>
            </div>
        `;
        
        const listTodo = document.getElementById('list-todo');
        const addNoteBtn = document.getElementById('add-note-btn-todo');
        const cancelNoteBtn = document.getElementById('cancel-note-button');
        const allCardsContainers = document.querySelectorAll('.cards-container');
        const saveButton = document.getElementById('button');

        addNoteBtn.addEventListener('click', () => {
            listTodo.classList.add('is-creating');
            document.getElementById('name').focus();
        });
        cancelNoteBtn.addEventListener('click', () => {
            listTodo.classList.remove('is-creating');
        });
        saveButton.addEventListener('click', save); 

        allCardsContainers.forEach(container => {
            container.addEventListener('dragover', (event) => {
                event.preventDefault();
            });
            container.addEventListener('drop', async (event) => {
                event.preventDefault();
                const noteId = event.dataTransfer.getData('noteId');
                if (!noteId) return;
                const newStatus = container.id.replace('cards-', '');
                const noteRef = doc(db, "notes", noteId);
                try {
                    await updateDoc(noteRef, { status: newStatus });
                } catch (e) {
                    console.error("Error al mover la nota: ", e);
                }
            });
        });

        const q = query(collection(db, "notes"), where("userId", "==", user.uid), orderBy("createdAt", "desc"));
        onSnapshot(q, (querySnapshot) => {
            const todoContainer = document.getElementById('cards-todo');
            const progressContainer = document.getElementById('cards-progress');
            const doneContainer = document.getElementById('cards-done');
            
            if (todoContainer) todoContainer.innerHTML ='';
            if (progressContainer) progressContainer.innerHTML = '';
            if (doneContainer) doneContainer.innerHTML = '';
            
            querySnapshot.forEach((doc) => {
                const note = doc.data();
                if (note.status === "todo") {
                    displayNoteOnScreen(todoContainer, doc.id, note.title, note.content);
                } else if (note.status === "progress") {
                    displayNoteOnScreen(progressContainer, doc.id, note.title, note.content);
                } else if (note.status === "done"){
                    displayNoteOnScreen(doneContainer, doc.id, note.title, note.content);
                }
            });
        }, (error) => {
             console.error("Error en el listener de notas (onSnapshot): ", error);
             if (error.code === 'failed-precondition' || error.code === 'permission-denied') {
                 alert("Error: Faltan permisos o un índice en Firestore. Revisa la consola para más detalles.");
             }
        });

    } else {
        if (boardContainer){
            boardContainer.innerHTML = '';
            boardContainer.innerHTML = `
            <div class="login-prompt" style="margin: auto;">
                <h2 data-lang-key="pleaseLogin">Please log in to view your notes.</h2>
                <p data-lang-key="noteLogin">Use your Google account to securely access your notes.</p>
            </div>`;
        }
    }
    
    if (typeof changeLang === 'function') {
        changeLang(currentLanguage);
    }
});

modalCloseButton.addEventListener("click", ()=> {
    noteModalOverlay.classList.remove("active")
});

noteModalOverlay.addEventListener("click", (event) =>{
    if (event.target === noteModalOverlay) { 
        noteModalOverlay.classList.remove("active")
    }
})

modalEditButton.addEventListener("click", async () => {
    const noteId = noteModalOverlay.dataset.noteId; 
    
    if (modalEditButton.textContent === langText[currentLanguage].editButton) { 
        modalTitle.contentEditable = true;
        modalContentText.contentEditable = true;
        modalTitle.classList.add('is-editing');
        modalContentText.classList.add('is-editing');
        modalContentText.focus();
        modalEditButton.textContent = langText[currentLanguage].saveModalButton;
    } 
    else if (modalEditButton.textContent === langText[currentLanguage].saveModalButton) { 
        modalTitle.contentEditable = false;
        modalContentText.contentEditable = false;
        modalTitle.classList.remove('is-editing');
        modalContentText.classList.remove('is-editing');
        const newTitle = modalTitle.textContent; 
        const newContent = modalContentText.textContent; 
        const noteRef = doc(db, "notes", noteId);
        try {
            await updateDoc(noteRef, {
                title: newTitle, 
                content: newContent
            });
            noteModalOverlay.classList.remove("active"); 
        } catch (e) {
            console.error("Error updating note from modal: ", e);
            alert(langText[currentLanguage].updateError);
            modalTitle.contentEditable = true;
            modalContentText.contentEditable = true;
            modalTitle.classList.add('is-editing');
            modalContentText.classList.add('is-editing');
        }
    }
});

async function save() {
    const user = auth.currentUser;
    if (!user) {
        alert(langText[currentLanguage].saveErrorLogin);
        return; 
    }
    
    const noteNameInput = document.getElementById("name");
    const noteContentInput = document.getElementById("note");
    
    if (noteNameInput.value.length > 0 && noteContentInput.value.length > 0) {
        const noteTitle = noteNameInput.value;
        const noteContentValue = noteContentInput.value;

        try {
            await addDoc(collection(db, "notes"), {
                title: noteTitle,
                content: noteContentValue,
                createdAt: serverTimestamp(),
                userId: user.uid,
                status: "todo"
            });
            
            noteNameInput.value = "";
            noteContentInput.value = "";
            alert(langText[currentLanguage].noteSaved);
            
            document.getElementById('list-todo').classList.remove('is-creating');

        } catch (e) {
            console.error("Error while saving the note: ", e);
            alert(langText[currentLanguage].saveError || "Error saving the note.");
        }
    } else {
        alert(langText[currentLanguage].emptyFields);
    }
}

function openModal(id, title, content, startEditing = false) {
    modalTitle.textContent = title;
    modalContentText.textContent = content;
    noteModalOverlay.dataset.noteId = id;
    if (startEditing) {
        modalTitle.contentEditable = true;
        modalContentText.contentEditable = true;
        modalTitle.classList.add('is-editing');
        modalContentText.classList.add('is-editing');
        modalEditButton.textContent = langText[currentLanguage].saveModalButton;
        modalTitle.focus();
    } else {
        modalTitle.contentEditable = false;
        modalContentText.contentEditable = false;
        modalTitle.classList.remove('is-editing');
        modalContentText.classList.remove('is-editing');
        modalEditButton.textContent = langText[currentLanguage].editButton;
    }
    noteModalOverlay.classList.add('active');
}

function displayNoteOnScreen(container, id, title, content) {
    const newNote = document.createElement("article");
    newNote.className = "note-card";
    newNote.dataset.id = id;
    newNote.draggable = true;

    newNote.addEventListener('dragstart', (event) => {
        event.dataTransfer.setData('noteId', id);
        setTimeout(() => newNote.classList.add('dragging'), 0);
    });
    newNote.addEventListener('dragend', () => {
        newNote.classList.remove('dragging');
    });

    newNote.addEventListener('click', (event) => {
        if (event.target.closest('.note-header button')) {
            return; 
        }
        openModal(id, title, content, false); 
    });

    const headerDiv = document.createElement("div");
    headerDiv.className = "note-header";
    const titleNote = document.createElement("h3");
    const notesContent = document.createElement("p");
    const deleteButton = document.createElement("button"); 
    deleteButton.className = "delete-btn";
    const editButton = document.createElement("button"); 
    editButton.className = "edit-btn";

    titleNote.textContent = title;
    notesContent.textContent = content;
    deleteButton.textContent = langText[currentLanguage].deleteButton;
    editButton.textContent = langText[currentLanguage].editButton;

    deleteButton.addEventListener("click", async function(event) {
        event.stopPropagation();
        
        if (confirm(langText[currentLanguage].confirmDelete)){
            try {
                await deleteDoc(doc(db, "notes", newNote.dataset.id));
            } catch (e) {
                console.error("Error al borrar la nota: ", e);
                alert("No se pudo borrar la nota.");
            }
        }
    });

    editButton.addEventListener("click", function(event) {
        event.stopPropagation();
        const noteId = newNote.dataset.id;
        const currentTitle = titleNote.textContent; 
        const currentContent = notesContent.textContent;
        openModal(noteId, currentTitle, currentContent, true);
    });

    headerDiv.appendChild(titleNote);
    headerDiv.appendChild(deleteButton);
    headerDiv.appendChild(editButton);
    newNote.appendChild(headerDiv);
    newNote.appendChild(notesContent);
    
    if (container) {
        container.appendChild(newNote);
    } else {
        console.error("Error: El contenedor de la tarjeta es nulo.", container, id, title);
    }
}