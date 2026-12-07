
import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("."));

// ===================================
// ПОДБОР БИЗНЕС-ИДЕЙ
// ===================================

app.post("/api/analyze", async (req, res) => {
    try {
        const { interests, skills, budget, businessType } = req.body;

        if (!interests || !skills || !budget || !businessType) {
            return res.status(400).json({
                error: "Заполни все ответы."
            });
        }

        if (!process.env.GROQ_API_KEY) {
            return res.status(500).json({
                error: "Не найден API-ключ Groq в файле .env."
            });
        }

        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
                },
                body: JSON.stringify({
                    model: "openai/gpt-oss-120b",
                    messages: [
                        {
                            role: "system",
                            content: `
Ты профессиональный бизнес-консультант FINDMYBUSINESS.

Отвечай на русском языке.
Подбирай реалистичные идеи с учетом интересов,
навыков, бюджета и предпочтений пользователя.

Верни результат строго в формате JSON.
Не добавляй Markdown или текст за пределами JSON.

Структура:

{
  "ideas": [
    {
      "name": "Название бизнеса",
      "description": "Описание бизнес-идеи",
      "investment": 100000,
      "monthly_revenue_estimate": 80000,
      "score": 8,
      "income_sources": ["Источник дохода"],
      "risks": ["Основной риск"],
      "first_steps": ["Первый шаг"]
    }
  ]
}

Правила:
- Предложи ровно 3 разные идеи.
- Все суммы указывай в рублях.
- investment — стартовые вложения.
- monthly_revenue_estimate — выручка, не чистая прибыль.
- score — соответствие пользователю от 1 до 10.
- Учитывай бюджет пользователя.
- Не обещай гарантированный доход.
- Используй реалистичные оценки.
`
                        },
                        {
                            role: "user",
                            content: `
Интересы: ${interests}
Навыки: ${skills}
Стартовый бюджет: ${budget}
Формат бизнеса: ${businessType}

Подбери три наиболее подходящие идеи.
`
                        }
                    ],
                    response_format: {
                        type: "json_object"
                    },
                    temperature: 0.7,
                    max_tokens: 2500
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Ошибка Groq:", data);
            throw new Error(data.error?.message || "Ошибка Groq API.");
        }

        const content = data.choices?.[0]?.message?.content;

        if (!content) {
            throw new Error("ИИ вернул пустой ответ.");
        }

        const parsed = JSON.parse(content);

        if (!Array.isArray(parsed.ideas) || parsed.ideas.length !== 3) {
            throw new Error("ИИ вернул некорректный список бизнес-идей.");
        }

        const ideas = parsed.ideas.map((idea) => {
            if (
                !idea.name ||
                !idea.description ||
                !Number.isFinite(Number(idea.investment)) ||
                !Number.isFinite(Number(idea.monthly_revenue_estimate)) ||
                !Number.isFinite(Number(idea.score))
            ) {
                throw new Error("В ответе ИИ не хватает данных.");
            }

            return {
                name: String(idea.name),
                description: String(idea.description),
                investment: Number(idea.investment),
                monthly_revenue_estimate: Number(idea.monthly_revenue_estimate),
                score: Math.max(1, Math.min(10, Number(idea.score))),
                income_sources: Array.isArray(idea.income_sources) ? idea.income_sources : [],
                risks: Array.isArray(idea.risks) ? idea.risks : [],
                first_steps: Array.isArray(idea.first_steps) ? idea.first_steps : []
            };
        });

        const result = ideas.map((idea, index) => `
${index + 1}. ${idea.name}

${idea.description}

Стартовые вложения: ${idea.investment.toLocaleString("ru-RU")} ₽
Месячная выручка: ${idea.monthly_revenue_estimate.toLocaleString("ru-RU")} ₽
Соответствие твоему профилю: ${idea.score}/10

Источники дохода:
${idea.income_sources.map(item => "- " + item).join("\n")}

Риски:
${idea.risks.map(item => "- " + item).join("\n")}

Первые шаги:
${idea.first_steps.map(item => "- " + item).join("\n")}
        `).join("\n\n--------------------\n");

        res.json({ result, ideas });

    } catch (error) {
        console.error("Ошибка сервера:", error);

        res.status(500).json({
            error: error.message || "Не удалось связаться с ИИ."
        });
    }
});


// ===================================
// ПОДРОБНОЕ ОБЪЯСНЕНИЕ БИЗНЕСА
// ===================================

app.post("/api/explain", async (req, res) => {
    try {
        const { ideaName } = req.body;

        if (!ideaName) {
            return res.status(400).json({
                error: "Не указано название бизнеса."
            });
        }

        if (!process.env.GROQ_API_KEY) {
            return res.status(500).json({
                error: "Не найден API-ключ Groq."
            });
        }

        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
                },
                body: JSON.stringify({
                    model: "openai/gpt-oss-120b",
                    messages: [
                        {
                            role: "system",
                            content: `
Ты автор простых и понятных бизнес-объяснений для FINDMYBUSINESS.

Твоя задача — объяснить бизнес человеку,
который никогда раньше не занимался предпринимательством.

ОЧЕНЬ ВАЖНО:
- Пиши простым повседневным русским языком.
- Обращайся к читателю на «ты».
- Не используй сложные термины.
- Если термин необходим, сразу объясни его.
- Не пиши огромные абзацы.
- Каждый абзац должен содержать 2-3 предложения.
- Не повторяй одну и ту же мысль.
- Не используй общие фразы без конкретики.
- Приводи понятные примеры.
- Не обещай гарантированную прибыль.
- Не придумывай точные цифры без оснований.

Оформи ответ СТРОГО по этой структуре:

💡 СУТЬ БИЗНЕСА
Объясни в 2-3 предложениях, что именно продаёт или предлагает этот бизнес.

⚙️ КАК ЭТО РАБОТАЕТ
По шагам объясни, что делает предприниматель и что получает клиент.

💰 ОТКУДА ПРИХОДЯТ ДЕНЬГИ
Объясни, за что платят клиенты и как бизнес зарабатывает.

🧰 ЧТО НУЖНО ДЛЯ СТАРТА
Перечисли необходимые вещи, инструменты и ресурсы.

📅 ЧТО ТЫ БУДЕШЬ ДЕЛАТЬ КАЖДЫЙ ДЕНЬ
Опиши обычный рабочий день владельца такого бизнеса.

⚠️ СЛОЖНОСТИ И РИСКИ
Расскажи о реальных трудностях и возможных проблемах.

🚀 КАК НАЧАТЬ С НУЛЯ
Дай 5 конкретных последовательных шагов,
которые новичок сможет выполнить самостоятельно.

В конце добавь раздел:

⭐ КОМУ ПОДОЙДЁТ ЭТОТ БИЗНЕС
Объясни, какие интересы и качества помогут в этом деле.

Не используй Markdown-заголовки с решётками.
Отделяй разделы пустыми строками.
Делай текст лёгким для чтения.
`
                        },
                        {
                            role: "user",
                            content: `
Объясни бизнес: ${ideaName}

Помни, что читатель — новичок.
Он должен после прочтения понять,
как устроен этот бизнес и с чего начать.
`
                        }
                    ],
                    temperature: 0.6,
                    max_tokens: 2000
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error?.message || "Ошибка Groq API.");
        }

        const explanation = data.choices?.[0]?.message?.content;

        if (!explanation) {
            throw new Error("ИИ не вернул объяснение.");
        }

        res.json({ explanation });

    } catch (error) {
        console.error("Ошибка объяснения:", error);

        res.status(500).json({
            error: error.message || "Не удалось получить объяснение."
        });
    }
});


// ===================================
// ЗАПУСК СЕРВЕРА
// ===================================

app.listen(PORT, () => {
    console.log(`FINDMYBUSINESS работает: http://localhost:${PORT}`);
});
