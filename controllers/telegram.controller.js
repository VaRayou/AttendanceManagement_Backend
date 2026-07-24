
const express = require("express");
const axios = require("axios");

const BOT_TOKEN = "8566074247:AAEevGDf6UB-AUYsqxoWMi3yIK09Y7LRl7c";
const CHAT_ID = "-5266115658"; // your group id

const sendMessage = async (req, res) => {
    const { message } = req.body;

    try {
        await axios.post(
            `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
            {
                chat_id: CHAT_ID,
                text: message,
                parse_mode: "HTML"
            }
        );

        res.json({ success: true });
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: "Failed to send message" });
    }
};
module.exports = { sendMessage };

