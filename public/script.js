
const noteForm = document.getElementById("noteForm");
const authorInput = document.getElementById("author");
const titleInput = document.getElementById("title");
const statusMessage = document.getElementById("statusMessage");
const notesList = document.getElementById("notesList");
const noteCount = document.getElementById("noteCount");
const formHeading = document.getElementById("formHeading");
const saveButton = document.getElementById("saveButton");
const refreshButton = document.getElementById("refreshButton");
const newButton = document.getElementById("newButton");

const editor = new SimpleMDE({
  element: document.getElementById("content"),
  spellChecker: false,
  placeholder: "Write your note using Markdown...",
  status: false,
  autofocus: false,
});

let editingNoteId = null;

function showMessage(message) {
  statusMessage.textContent = message;
}

function resetForm() {
  editingNoteId = null;
  noteForm.reset();
  editor.value("");
  formHeading.textContent = "Create a Note";
  saveButton.textContent = "Save Note";
  showMessage("");
}

async function loadNotes() {
  notesList.replaceChildren();

  const loading = document.createElement("p");
  loading.textContent = "Loading notes...";
  notesList.appendChild(loading);

  try {
    const response = await fetch("/api/notes");

    if (!response.ok) {
      throw new Error("Could not load notes");
    }

    const notes = await response.json();

    notesList.replaceChildren();

    noteCount.textContent =
      `${notes.length} ${notes.length === 1 ? "note" : "notes"}`;

    if (notes.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No notes yet. Create your first note!";
      notesList.appendChild(empty);
      return;
    }

    notes.forEach((note) => {
      const card = document.createElement("article");
      card.className = "note-item";

      const title = document.createElement("h3");
      title.textContent = note.title;

      const meta = document.createElement("p");
      meta.className = "note-meta";
      meta.textContent =
        `By ${note.author} · Updated ${new Date(note.updatedAt).toLocaleString()}`;

      const preview = document.createElement("p");
      preview.className = "note-preview";
      preview.textContent = note.content || "This note has no content yet.";

      const actions = document.createElement("div");
      actions.className = "note-actions";

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.textContent = "Edit";
      editButton.dataset.action = "edit";
      editButton.dataset.id = note._id;

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";
      deleteButton.className = "delete-button";
      deleteButton.dataset.action = "delete";
      deleteButton.dataset.id = note._id;

      actions.append(editButton, deleteButton);
      card.append(title, meta, preview, actions);
      notesList.appendChild(card);
    });
  } catch (error) {
    notesList.replaceChildren();

    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent =
      "Could not load notes. Check your server connection.";

    notesList.appendChild(message);
    showMessage(error.message);
  }
}

noteForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const author = authorInput.value.trim();
  const content = editor.value();

  if (!title || !author) {
    showMessage("Please enter your name and a note title.");
    return;
  }

  const noteData = { title, author, content };

  const url = editingNoteId
    ? `/api/notes/${editingNoteId}`
    : "/api/notes";

  const method = editingNoteId ? "PUT" : "POST";

  saveButton.disabled = true;
  showMessage("Saving note...");

  try {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(noteData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not save note");
    }

    showMessage(data.message);
    resetForm();
    await loadNotes();
  } catch (error) {
    showMessage(error.message || "Could not connect to server.");
  } finally {
    saveButton.disabled = false;
  }
});

notesList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const noteId = button.dataset.id;
  const action = button.dataset.action;

  if (action === "edit") {
    try {
      const response = await fetch(`/api/notes/${noteId}`);
      const note = await response.json();

      if (!response.ok) {
        throw new Error(note.message || "Could not open note");
      }

      editingNoteId = note._id;
      authorInput.value = note.author;
      titleInput.value = note.title;
      editor.value(note.content || "");

      formHeading.textContent = "Edit Note";
      saveButton.textContent = "Update Note";
      showMessage("Editing selected note.");

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      showMessage(error.message);
    }
  }

  if (action === "delete") {
    if (!window.confirm("Are you sure you want to delete this note?")) {
      return;
    }

    try {
      const response = await fetch(`/api/notes/${noteId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete note");
      }

      if (editingNoteId === noteId) {
        resetForm();
      }

      showMessage(data.message);
      await loadNotes();
    } catch (error) {
      showMessage(error.message);
    }
  }
});

newButton.addEventListener("click", resetForm);
refreshButton.addEventListener("click", loadNotes);

loadNotes();
