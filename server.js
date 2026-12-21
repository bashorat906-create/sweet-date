
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

const BOT_TOKEN = process.env.BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

app.post("/api/appointment", async (req, res) => {
    try {
        const { date, time, location } = req.body;

        if (!date || !time || !location) {
            return res.status(400).json({
                success: false,
                message: "Barcha maydonlarni to'ldiring."
            });
        }

        if (
            typeof date !== "string" ||
            typeof time !== "string" ||
            typeof location !== "string" ||
            location.length > 200 ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
        ) {
            return res.status(400).json({
                success: false,
                message: "Ma'lumotlar noto'g'ri."
            });
        }

        if (!BOT_TOKEN || !CHAT_ID) {
            return res.status(500).json({
                success: false,
                message: "Telegram sozlamalari to'liq emas."
            });
        }

       const [year, month, day] = date.split("-").map(Number);

const dateObject = new Date(year, month - 1, day);

if (
    Number.isNaN(dateObject.getTime()) ||
    dateObject.getFullYear() !== year ||
    dateObject.getMonth() !== month - 1 ||
    dateObject.getDate() !== day
) {
    return res.status(400).json({
        success: false,
        message: "Sana noto'g'ri."
    });
}

        const formattedDate = dateObject.toLocaleDateString(
            "uz-UZ",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

        const safeLocation = location.replace(
            /[&<>]/g,
            ""
        );

        const message = [
            "💗 YANGI UCHRASHUV TAKLIFI!",
            "",
            `📅 Sana: ${formattedDate}`,
            `⏰ Vaqt: ${time}`,
            `📍 Manzil: ${safeLocation}`,
            "",
            "Sweet Date ♡"
        ].join("\n");

        const telegramResponse = await fetch(
            `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    chat_id: CHAT_ID,
                    text: message
                })
            }
        );

        const result = await telegramResponse.json();

        if (!result.ok) {
            console.error("Telegram:", result.description);

            return res.status(502).json({
                success: false,
                message: "Telegram xabarni yubora olmadi."
            });
        }

        res.json({
            success: true,
            message: "Xabaringiz muvaffaqiyatli yuborildi! ♡"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Serverda xatolik yuz berdi."
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Sweet Date: http://localhost:${PORT}`);
});
