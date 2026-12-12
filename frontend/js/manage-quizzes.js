
const API_URL = "http://localhost:5000/api";
const token = localStorage.getItem("token");

const params = new URLSearchParams(window.location.search);
const courseId = params.get("id");

const quizzesList = document.getElementById("quizzesList");
const totalQuizzes = document.getElementById("totalQuizzes");
const publishedQuizzes = document.getElementById("publishedQuizzes");
const draftQuizzes = document.getElementById("draftQuizzes");

let questionCount = 0;

function showMessage(message, type = "danger") {
    const box = document.getElementById("message");
    box.className = `alert alert-${type}`;
    box.textContent = message;
    box.classList.remove("d-none");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

async function apiRequest(url, options = {}) {
    if (!token) throw new Error("Please login first.");

    const response = await fetch(API_URL + url, {
        ...options,
        headers: {
            ...(options.headers || {}),
            Authorization: `Bearer ${token}`,
            ...(options.body ? { "Content-Type": "application/json" } : {})
        }
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
}

async function loadQuizzes() {
    if (!courseId) {
        quizzesList.innerHTML =
            `<div class="col-12"><div class="alert alert-warning">
            Course ID missing. Open Manage Quizzes from your course.
            </div></div>`;
        return;
    }

    try {
        const data = await apiRequest(`/quizzes/course/${courseId}`);
        const quizzes = data.quizzes || [];

        totalQuizzes.textContent = quizzes.length;
        publishedQuizzes.textContent =
            quizzes.filter(q => q.isPublished).length;
        draftQuizzes.textContent =
            quizzes.filter(q => !q.isPublished).length;

        if (!quizzes.length) {
            quizzesList.innerHTML = `
                <div class="col-12">
                    <div class="empty-state">
                        <i class="bi bi-patch-question"></i>
                        <h5 class="mt-3">No quizzes yet</h5>
                        <p class="text-muted">Create your first course quiz.</p>
                    </div>
                </div>`;
            return;
        }

        quizzesList.innerHTML = quizzes.map(quiz => `
            <div class="col-md-6 col-xl-4">
                <div class="quiz-card">
                    <h5>${escapeHTML(quiz.title)}</h5>
                    <p class="text-secondary">
                        ${escapeHTML(quiz.description || "No description")}
                    </p>

                    <span class="badge ${quiz.isPublished
                        ? "bg-success" : "bg-secondary"}">
                        ${quiz.isPublished ? "Published" : "Draft"}
                    </span>

                    <p class="mt-3 mb-1">
                        Questions: ${(quiz.questions || []).length}
                    </p>
                    <p>Total Marks: ${Number(quiz.totalMarks || 0)}</p>

                    <div class="quiz-actions">
                        <button class="btn btn-primary btn-sm"
                            onclick="editQuiz('${quiz._id}')">Edit</button>

                        <button class="btn btn-danger btn-sm"
                            onclick="deleteQuiz('${quiz._id}')">Delete</button>

                        <button class="btn ${quiz.isPublished
                            ? "btn-warning" : "btn-success"} btn-sm"
                            onclick="toggleQuizPublish('${quiz._id}')">
                            ${quiz.isPublished ? "Unpublish" : "Publish"}
                        </button>
                    </div>
                </div>
            </div>
        `).join("");

    } catch (error) {
        quizzesList.innerHTML =
            `<div class="col-12"><div class="alert alert-danger">
            ${escapeHTML(error.message)}
            </div></div>`;
    }
}

function openCreateQuiz() {
    if (!courseId) {
        showMessage("Course ID missing. Open this page from Manage Courses.");
        return;
    }

    document.getElementById("createQuizForm").reset();
    document.getElementById("questionsContainer").innerHTML = "";
    questionCount = 0;
    addQuestion();

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("createQuizModal")
    ).show();
}

// Add a question with four options
function addQuestion() {
    questionCount++;

    const card = document.createElement("div");
    card.className = "card p-3 mb-3";

    card.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="mb-0">Question ${questionCount}</h6>
            <button type="button" class="btn btn-outline-danger btn-sm remove-question">
                Remove
            </button>
        </div>

        <input type="text" class="form-control question-text mb-3"
            placeholder="Enter question" required>

        <label class="form-label">Options</label>

        ${[1, 2, 3, 4].map((n, i) => `
            <input type="text"
                class="form-control option mb-2"
                placeholder="Option ${n}" required>
        `).join("")}

        <label class="form-label mt-2">Correct Answer</label>
        <select class="form-select correct-answer mb-3" required>
            <option value="">Select correct option</option>
            <option value="0">Option 1</option>
            <option value="1">Option 2</option>
            <option value="2">Option 3</option>
            <option value="3">Option 4</option>
        </select>

        <label class="form-label">Marks</label>
        <input type="number" class="form-control question-marks"
            value="1" min="1" step="1" required>
    `;

    card.querySelector(".remove-question").addEventListener("click", () => {
        card.remove();
    });

    document.getElementById("questionsContainer").appendChild(card);
}

// Publish / Unpublish
async function toggleQuizPublish(id) {
    try {
        const data = await apiRequest(`/quizzes/${id}/publish`, {
            method: "PATCH"
        });

        showMessage(data.message, "success");
        await loadQuizzes();
    } catch (error) {
        showMessage(error.message);
    }
}

// Delete
async function deleteQuiz(id) {
    if (!confirm("Are you sure you want to delete this quiz?")) return;

    try {
        const data = await apiRequest(`/quizzes/${id}`, {
            method: "DELETE"
        });

        showMessage(data.message, "success");
        await loadQuizzes();
    } catch (error) {
        showMessage(error.message);
    }
}

// Edit title and description
async function editQuiz(id) {
    try {
        const data = await apiRequest(`/quizzes/${id}`);
        const quiz = data.quiz;

        const title = prompt("Enter quiz title:", quiz.title);
        if (title === null || !title.trim()) return;

        const description = prompt(
            "Enter quiz description:",
            quiz.description || ""
        );

        if (description === null) return;

        const updated = await apiRequest(`/quizzes/${id}`, {
            method: "PUT",
            body: JSON.stringify({
                title: title.trim(),
                description: description.trim()
            })
        });

        showMessage(updated.message || "Quiz updated successfully.", "success");
        await loadQuizzes();

    } catch (error) {
        showMessage(error.message);
    }
}

// Create Quiz
document.getElementById("createQuizForm").addEventListener("submit", async e => {
    e.preventDefault();

    const title = document.getElementById("quizTitle").value.trim();
    const description =
        document.getElementById("quizDescription").value.trim();

    const cards = document.querySelectorAll("#questionsContainer .card");

    if (!title || cards.length === 0) {
        alert("Enter quiz title and add at least one question.");
        return;
    }

    const questions = [];

    for (const card of cards) {
        const questionText =
            card.querySelector(".question-text").value.trim();

        const options = [...card.querySelectorAll(".option")]
            .map(input => input.value.trim());

        const correctAnswer =
            card.querySelector(".correct-answer").value;

        const marks =
            Number(card.querySelector(".question-marks").value);

        if (!questionText || options.length < 2 ||
            options.some(option => !option) ||
            correctAnswer === "" ||
            !Number.isInteger(marks) || marks < 1) {
            alert("Please complete all question fields correctly.");
            return;
        }

        questions.push({
            questionText,
            options,
            correctAnswer: Number(correctAnswer),
            marks
        });
    }

    const saveButton = e.target.querySelector('[type="submit"]');
    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        const data = await apiRequest("/quizzes", {
            method: "POST",
            body: JSON.stringify({
                title,
                description,
                course: courseId,
                questions
            })
        });

        showMessage(data.message || "Quiz created successfully!", "success");

        e.target.reset();
        document.getElementById("questionsContainer").innerHTML = "";
        questionCount = 0;

        bootstrap.Modal.getInstance(
            document.getElementById("createQuizModal")
        )?.hide();

        await loadQuizzes();

    } catch (error) {
        alert(error.message);
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save Quiz";
    }
});

loadQuizzes();
