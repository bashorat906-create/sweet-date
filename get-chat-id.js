
require("dotenv").config();

async function getChatId() {
    const token = process.env.BOT_TOKEN;

    if (!token || token === "BU_YERGA_BOT_TOKEN") {
        console.log("Avval .env fayliga bot tokenini kiriting.");
        return;
    }

    try {
        const response = await fetch(
            `https://api.telegram.org/bot${token}/getUpdates`
        );

        const data = await response.json();

        if (!data.ok) {
            console.log("Telegram xatosi:", data.description);
            return;
        }

        if (!data.result.length) {
            console.log("Botga avval /start yuboring.");
            return;
        }

        const chats = new Map();

        for (const update of data.result) {
            const message = update.message || update.edited_message;

            if (message?.chat) {
                chats.set(
                    String(message.chat.id),
                    message.chat
                );
            }
        }

        if (!chats.size) {
            console.log("Chat topilmadi. Botga /start yuboring.");
            return;
        }

        for (const chat of chats.values()) {
            console.log("Chat ID:", chat.id);
            console.log("Chat turi:", chat.type);
        }

        console.log("\nKerakli Chat ID'ni .env fayliga yozing.");

    } catch (error) {
        console.error("Xatolik:", error.message);
    }
}

getChatId();
