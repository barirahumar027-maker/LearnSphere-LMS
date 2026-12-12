
const API_URL = "http://localhost:5000/api";
const token = localStorage.getItem("token");

const params = new URLSearchParams(window.location.search);
const courseId = params.get("id");

const quizzesList = document.getElementById("quizzesList");
const totalQuizzes = document.getElementById("totalQuizzes");
const publishedQuizzes = document.getElementById("publishedQuizzes");
const draftQuizzes = document.getElementById("draftQuizzes");

async function loadQuizzes() {
    if (!courseId) {
        quizzesList.innerHTML = "<p class='text-danger'>Course ID missing.</p>";
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/quizzes/course/${courseId}`,
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
                cache: "no-store"
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to load quizzes");
        }

        const quizzes = data.quizzes || [];

        totalQuizzes.textContent = quizzes.length;
        publishedQuizzes.textContent = quizzes.filter(q => q.isPublished).length;
        draftQuizzes.textContent = quizzes.filter(q => !q.isPublished).length;

        if (quizzes.length === 0) {
            quizzesList.innerHTML = "<p>No quizzes created yet.</p>";
            return;
        }

        quizzesList.innerHTML = quizzes.map(quiz => `
            <div class="card p-3 mb-3">
                <h5>${quiz.title}</h5>
                <p>${quiz.description || "No description"}</p>

                <span class="badge ${quiz.isPublished ? "bg-success" : "bg-secondary"}">
                    ${quiz.isPublished ? "Published" : "Draft"}
                </span>

                <p class="mt-2 mb-2">Total Marks: ${quiz.totalMarks}</p>

                <div class="d-flex gap-2">
                    <button class="btn btn-primary"
                        onclick="editQuiz('${quiz._id}')">
                        Edit
                    </button>

                    <button class="btn btn-danger"
                        onclick="deleteQuiz('${quiz._id}')">
                        Delete
                    </button>

                    <button class="btn ${quiz.isPublished ? "btn-warning" : "btn-success"}"
                        onclick="toggleQuizPublish('${quiz._id}')">
                        ${quiz.isPublished ? "Unpublish" : "Publish"}
                    </button>
                </div>
            </div>
        `).join("");

    } catch (error) {
        console.error(error);
        quizzesList.innerHTML = `<p class="text-danger">${error.message}</p>`;
    }
}

function openCreateQuiz() {
    const modalElement = document.getElementById("createQuizModal");
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
}

// PUBLISH / UNPUBLISH
async function toggleQuizPublish(quizId) {
    try {
        const response = await fetch(`${API_URL}/quizzes/${quizId}/publish`, {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to update quiz status");
        }

        alert(data.message);
        await loadQuizzes();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// DELETE QUIZ
async function deleteQuiz(quizId) {
    if (!confirm("Are you sure you want to delete this quiz?")) return;

    try {
        const response = await fetch(`${API_URL}/quizzes/${quizId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to delete quiz");
        }

        alert(data.message);
        await loadQuizzes();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// EDIT QUIZ
async function editQuiz(quizId) {
    try {
        const response = await fetch(`${API_URL}/quizzes/${quizId}`, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        });

        const data = await response.json();

        console.log("Quiz details:", data);

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to load quiz");
        }

        const quiz = data.quiz;

        if (!quiz) {
            throw new Error("Quiz details not found");
        }

        const newTitle = prompt("Enter quiz title:", quiz.title);

        if (newTitle === null || !newTitle.trim()) return;

        const newDescription = prompt(
            "Enter quiz description:",
            quiz.description || ""
        );

        if (newDescription === null) return;

        const updateResponse = await fetch(`${API_URL}/quizzes/${quizId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify({
                title: newTitle.trim(),
                description: newDescription.trim()
            })
        });

        const updateData = await updateResponse.json();

        if (!updateResponse.ok || !updateData.success) {
            throw new Error(updateData.message || "Failed to update quiz");
        }

        alert("Quiz updated successfully!");
        await loadQuizzes();

    } catch (error) {
        console.error("Edit Quiz Error:", error);
        alert(error.message);
    }
}

console.log("Quiz JS Loaded");
console.log("Course ID:", courseId);

loadQuizzes();

document.getElementById("createQuizForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const title = document.getElementById("quizTitle").value.trim();
    const description = document.getElementById("quizDescription").value.trim();

    const questionCards = document.querySelectorAll("#questionsContainer .card");

    if (questionCards.length === 0) {
        alert("Please add at least one question.");
        return;
    }

    const questions = [];

    for (const card of questionCards) {
        const questionText = card.querySelector(".question-text").value.trim();

        const options = Array.from(card.querySelectorAll(".option"))
            .map(option => option.value.trim());

        const correctAnswer = card.querySelector(".correct-answer").value;
        const marks = Number(card.querySelector(".question-marks").value);

        if (!questionText || options.some(option => !option) ||
            correctAnswer === "" || !Number.isInteger(marks) || marks < 1) {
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

    const totalMarks = questions.reduce((sum, question) => sum + question.marks, 0);

    try {
        const response = await fetch(`${API_URL}/quizzes`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify({
                title,
                description,
                course: courseId,
                questions,
                totalMarks
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to create quiz");
        }

        alert("Quiz created successfully!");

        document.getElementById("createQuizForm").reset();
        document.getElementById("questionsContainer").innerHTML = "";

        const modalElement = document.getElementById("createQuizModal");
        bootstrap.Modal.getInstance(modalElement)?.hide();

        await loadQuizzes();

    } catch (error) {
        console.error("Create Quiz Error:", error);
        alert(error.message);
    }
});
