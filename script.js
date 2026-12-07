
const startButton = document.getElementById("startButton");
const loginButton = document.querySelector(".login-button");

// Основные разделы
const accountSection = document.getElementById("account");
const homeLogo = document.getElementById("homeLogo");
const homeFromAccount = document.getElementById("homeFromAccount");

const userNameInput = document.getElementById("userName");
const saveProfileButton = document.getElementById("saveProfileButton");

const heroSection = document.querySelector(".hero");
const interviewSection = document.getElementById("interview");
const resultsSection = document.getElementById("results");

const aiResult = document.getElementById("aiResult");

const nextButton = document.getElementById("nextButton");
const backButton = document.getElementById("backButton");

const interestsInput = document.getElementById("interests");
const skillsInput = document.getElementById("skills");

const favoriteIdeasContainer = document.getElementById("favoriteIdeas");
const analysisHistoryContainer = document.getElementById("analysisHistory");

const questions = [
    document.getElementById("firstQuestion"),
    document.getElementById("secondQuestion"),
    document.getElementById("thirdQuestion"),
    document.getElementById("fourthQuestion")
];

const stepLabel = document.getElementById("stepLabel");
const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");

let currentStep = 1;
let businessChart = null;
let budgetChart = null;


// =====================================
// РАБОТА С ЛИЧНЫМ КАБИНЕТОМ
// =====================================

// Открытие личного кабинета
loginButton.addEventListener("click", function() {
    heroSection.style.display = "none";
    interviewSection.style.display = "none";
    resultsSection.style.display = "none";
    accountSection.style.display = "block";

    document.getElementById("how-it-works").style.display = "none";
    document.getElementById("features").style.display = "none";

    renderFavoriteIdeas();
    renderAnalysisHistory();

    window.scrollTo({ top: 0, behavior: "smooth" });
});


// Возвращение на главную
function goHome() {
    accountSection.style.display = "none";
    interviewSection.style.display = "none";
    resultsSection.style.display = "none";

    heroSection.style.display = "flex";

    document.getElementById("how-it-works").style.display = "block";
    document.getElementById("features").style.display = "block";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

homeLogo.addEventListener("click", goHome);
// Работа навигации по разделам
document.querySelectorAll(".navigation a").forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();

        accountSection.style.display = "none";
        interviewSection.style.display = "none";
        resultsSection.style.display = "none";

        heroSection.style.display = "flex";

        document.getElementById("how-it-works").style.display = "block";
        document.getElementById("features").style.display = "block";

        const target = document.querySelector(this.getAttribute("href"));

        if (target) {
            setTimeout(() => {
                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }, 100);
        }
    });
});
homeFromAccount.addEventListener("click", goHome);


// Загрузка сохранённого имени
userNameInput.value = localStorage.getItem("fbUserName") || "";


// Сохранение имени
saveProfileButton.addEventListener("click", function() {
    const name = userNameInput.value.trim();

    if (!name) {
        alert("Сначала введи своё имя.");
        return;
    }

    localStorage.setItem("fbUserName", name);
    alert("Имя успешно сохранено!");
});


// =====================================
// ИЗБРАННОЕ
// =====================================

// Получение избранных идей
function getFavoriteIdeas() {
    return JSON.parse(
        localStorage.getItem("fbFavoriteIdeas") || "[]"
    );
}


// Сохранение идеи в избранное
function saveFavoriteIdea(idea) {
    const favorites = getFavoriteIdeas();

    if (favorites.some(item => item.name === idea.name)) {
        alert("Эта идея уже есть в избранном.");
        return;
    }

    favorites.push(idea);

    localStorage.setItem(
        "fbFavoriteIdeas",
        JSON.stringify(favorites)
    );

    renderFavoriteIdeas();

    alert("Идея добавлена в избранное!");
}


// Отображение избранного
function renderFavoriteIdeas() {
    const favorites = getFavoriteIdeas();

    favoriteIdeasContainer.innerHTML = "";

    if (favorites.length === 0) {
        favoriteIdeasContainer.textContent =
            "Пока здесь нет сохранённых идей.";
        return;
    }

    favorites.forEach(idea => {
        const item = document.createElement("div");

        const title = document.createElement("h4");
        title.textContent = "⭐ " + idea.name;

        const description = document.createElement("p");
        description.textContent = idea.description;

        const investment = document.createElement("p");
        investment.textContent =
            "Стартовые вложения: " + formatMoney(idea.investment);

        const removeButton = document.createElement("button");
        removeButton.textContent = "Удалить из избранного";

        removeButton.addEventListener("click", function() {
            const updated = getFavoriteIdeas().filter(
                saved => saved.name !== idea.name
            );

            localStorage.setItem(
                "fbFavoriteIdeas",
                JSON.stringify(updated)
            );

            renderFavoriteIdeas();
        });

        item.append(title, description, investment, removeButton);

        favoriteIdeasContainer.appendChild(item);
    });
}


// =====================================
// ИСТОРИЯ ПОДБОРОВ
// =====================================

// Сохранение истории
function saveAnalysisHistory(ideas) {
    const history = JSON.parse(
        localStorage.getItem("fbAnalysisHistory") || "[]"
    );

    history.unshift({
        date: new Date().toLocaleString("ru-RU"),
        ideas: ideas
    });

    localStorage.setItem(
        "fbAnalysisHistory",
        JSON.stringify(history.slice(0, 10))
    );

    renderAnalysisHistory();
}


// Отображение истории
function renderAnalysisHistory() {
    const history = JSON.parse(
        localStorage.getItem("fbAnalysisHistory") || "[]"
    );

    analysisHistoryContainer.innerHTML = "";

    if (history.length === 0) {
        analysisHistoryContainer.textContent =
            "Здесь будут отображаться твои предыдущие подборы.";
        return;
    }

    history.forEach(entry => {
        const item = document.createElement("div");

        const date = document.createElement("h4");
        date.textContent = "📅 " + entry.date;

        const names = document.createElement("p");
        names.textContent = entry.ideas
            .map(idea => idea.name)
            .join(", ");

        item.append(date, names);
        analysisHistoryContainer.appendChild(item);
    });
}


// =====================================
// ИНТЕРВЬЮ
// =====================================

function updateInterview() {
    questions.forEach((question, index) => {
        question.style.display =
            index + 1 === currentStep ? "block" : "none";
    });

    const percent = currentStep * 25;

    stepLabel.textContent = "ШАГ " + currentStep + " ИЗ 4";
    progressPercent.textContent = percent + "%";
    progressFill.style.width = percent + "%";

    backButton.disabled = currentStep === 1;

    nextButton.textContent =
        currentStep === 4 ? "Завершить →" : "Продолжить →";
}


// =====================================
// ФОРМАТИРОВАНИЕ ДЕНЕГ
// =====================================

function formatMoney(value) {
    return Number(value).toLocaleString("ru-RU") + " ₽";
}


// =====================================
// СОЗДАНИЕ КАРТОЧКИ БИЗНЕСА
// =====================================

function createBusinessCard(idea, index) {
    const card = document.createElement("article");
    card.className = "business-card";

    const content = document.createElement("div");
    content.className = "business-card-content";

    const number = document.createElement("p");
    number.textContent = "БИЗНЕС-ИДЕЯ №" + (index + 1);

    const title = document.createElement("h3");
    title.textContent = idea.name;

    const description = document.createElement("p");
    description.textContent = idea.description;

    const investment = document.createElement("p");
    investment.textContent =
        "Стартовые вложения: " + formatMoney(idea.investment);

    const revenue = document.createElement("p");
    revenue.textContent =
        "Ориентировочная месячная выручка: " +
        formatMoney(idea.monthly_revenue_estimate);

    const score = document.createElement("p");
    score.textContent =
        "Соответствие твоему профилю: " + idea.score + "/10";

    content.append(
        number,
        title,
        description,
        investment,
        revenue,
        score
    );


    // Списки информации о бизнесе
    function addList(titleText, items) {
        const heading = document.createElement("h4");
        heading.textContent = titleText;

        const list = document.createElement("ul");

        items.forEach(item => {
            const li = document.createElement("li");
            li.textContent = item;
            list.appendChild(li);
        });

        content.append(heading, list);
    }

    addList("Источники дохода", idea.income_sources);
    addList("Основные риски", idea.risks);
    addList("Первые шаги", idea.first_steps);


    // Кнопка подробного объяснения
    const detailsButton = document.createElement("button");
    detailsButton.textContent = "Подробнее о бизнесе →";

    detailsButton.addEventListener("click", async function() {
        detailsButton.disabled = true;
        detailsButton.textContent = "ИИ готовит объяснение...";

        try {
            const response = await fetch("/api/explain", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ideaName: idea.name
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Ошибка сервера.");
            }

            const explanationWindow = document.createElement("div");
            explanationWindow.className = "business-explanation";

            const explanationTitle = document.createElement("h3");
            explanationTitle.textContent =
                "✨ Разбираем бизнес простыми словами";

            const explanationSubtitle = document.createElement("p");
            explanationSubtitle.textContent =
                "Всё самое важное о бизнесе — понятно и без сложных терминов.";

            const explanationText = document.createElement("div");
            explanationText.className = "explanation-text";
            explanationText.textContent =
                data.explanation || "ИИ не вернул объяснение.";

            explanationWindow.append(
                explanationTitle,
                explanationSubtitle,
                explanationText
            );

            content.appendChild(explanationWindow);

            detailsButton.textContent = "Объяснение готово ✓";

        } catch (error) {
            alert("Не удалось получить объяснение: " + error.message);

            detailsButton.textContent = "Попробовать ещё раз →";

        } finally {
            detailsButton.disabled = false;
        }
    });

    content.appendChild(detailsButton);


    // Кнопка избранного
    const favoriteButton = document.createElement("button");

    favoriteButton.textContent = getFavoriteIdeas().some(
        item => item.name === idea.name
    ) ? "✓ В избранном" : "☆ В избранное";

    favoriteButton.addEventListener("click", function() {
        if (getFavoriteIdeas().some(item => item.name === idea.name)) {
            alert("Эта идея уже есть в избранном.");
            return;
        }

        saveFavoriteIdea(idea);
        favoriteButton.textContent = "✓ В избранном";
    });

    content.appendChild(favoriteButton);

    card.appendChild(content);

    return card;
}


// =====================================
// ОТОБРАЖЕНИЕ БИЗНЕС-ИДЕЙ
// =====================================

function showBusinessIdeas(ideas) {
    aiResult.innerHTML = "";

    const heading = document.createElement("h2");
    heading.textContent = "ТВОИ БИЗНЕС-ИДЕИ ОТ FINDMYBUSINESS";

    aiResult.appendChild(heading);

    const cardsContainer = document.createElement("div");
    cardsContainer.className = "business-cards";

    ideas.forEach((idea, index) => {
        cardsContainer.appendChild(
            createBusinessCard(idea, index)
        );
    });

    aiResult.appendChild(cardsContainer);
}


// =====================================
// ПОСТРОЕНИЕ ГРАФИКОВ
// =====================================

function showCharts(ideas) {
    const businessCanvas = document.getElementById("businessChart");
    const budgetCanvas = document.getElementById("budgetChart");

    if (!businessCanvas || !budgetCanvas) {
        console.error("Не найдены canvas для графиков.");
        return;
    }

    if (typeof Chart === "undefined") {
        console.error("Chart.js не подключен.");
        return;
    }

    if (businessChart) {
        businessChart.destroy();
    }

    if (budgetChart) {
        budgetChart.destroy();
    }

    const names = ideas.map(idea => idea.name);

    businessChart = new Chart(businessCanvas, {
        type: "bar",
        data: {
            labels: names,
            datasets: [{
                label: "Соответствие твоему профилю (из 10)",
                data: ideas.map(idea => idea.score)
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 10
                }
            }
        }
    });

    budgetChart = new Chart(budgetCanvas, {
        type: "bar",
        data: {
            labels: names,
            datasets: [{
                label: "Стартовые вложения (₽)",
                data: ideas.map(idea => idea.investment)
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return Number(value).toLocaleString("ru-RU") + " ₽";
                        }
                    }
                }
            }
        }
    });
}


// =====================================
// НАЧАЛО ИНТЕРВЬЮ
// =====================================

startButton.addEventListener("click", function() {
    heroSection.style.display = "none";
    interviewSection.style.display = "flex";

    resultsSection.style.display = "none";
    aiResult.innerHTML = "";

    currentStep = 1;
    updateInterview();

    interviewSection.scrollIntoView({
        behavior: "smooth"
    });
});


// =====================================
// ОТПРАВКА ОТВЕТОВ ИИ
// =====================================

nextButton.addEventListener("click", async function() {

    if (currentStep === 1 && interestsInput.value.trim() === "") {
        alert("Расскажи, чем тебе нравится заниматься.");
        interestsInput.focus();
        return;
    }

    if (currentStep === 2 && skillsInput.value.trim() === "") {
        alert("Расскажи, какие навыки у тебя есть.");
        skillsInput.focus();
        return;
    }

    if (currentStep === 3) {
        const selectedBudget = document.querySelector(
            'input[name="budget"]:checked'
        );

        if (!selectedBudget) {
            alert("Выбери свой стартовый бюджет.");
            return;
        }
    }

    if (currentStep === 4) {
        const selectedBusinessType = document.querySelector(
            'input[name="businessType"]:checked'
        );

        if (!selectedBusinessType) {
            alert("Выбери формат бизнеса.");
            return;
        }

        const selectedBudget = document.querySelector(
            'input[name="budget"]:checked'
        );

        nextButton.disabled = true;
        backButton.disabled = true;
        nextButton.textContent = "ИИ анализирует ответы...";

        resultsSection.style.display = "block";

        aiResult.textContent =
            "✨ FINDMYBUSINESS анализирует твои ответы...";

        resultsSection.scrollIntoView({
            behavior: "smooth"
        });

        try {
            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    interests: interestsInput.value.trim(),
                    skills: skillsInput.value.trim(),
                    budget: selectedBudget.value,
                    businessType: selectedBusinessType.value
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Ошибка сервера."
                );
            }

            if (!Array.isArray(data.ideas) || data.ideas.length !== 3) {
                throw new Error(
                    "ИИ вернул некорректные данные для карточек."
                );
            }

            interviewSection.style.display = "none";

            showBusinessIdeas(data.ideas);
            showCharts(data.ideas);

            // Сохраняем подбор в историю
            saveAnalysisHistory(data.ideas);

            resultsSection.scrollIntoView({
                behavior: "smooth"
            });

        } catch (error) {
            aiResult.textContent =
                "Не удалось получить ответ от ИИ.\n\n" +
                error.message +
                "\n\nПопробуй ещё раз.";

            console.error("Ошибка:", error);

        } finally {
            nextButton.disabled = false;
            backButton.disabled = false;
            nextButton.textContent = "Завершить →";
        }

        return;
    }

    currentStep++;
    updateInterview();
});


// =====================================
// КНОПКА НАЗАД
// =====================================

backButton.addEventListener("click", function() {
    if (currentStep > 1) {
        currentStep--;
        updateInterview();
    }
});


// Запуск интервью
updateInterview();
