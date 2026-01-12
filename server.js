import "dotenv/config";
import express from "express";
import multer from "multer";
import fs from "fs";
import cors from "cors";
import OpenAI from "openai";

const app = express();
app.use(cors());

const upload = multer({ dest: "uploads/" });

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.post("/transcrever", upload.single("audio"), async (req, res) => {
    try {
        if (!req.file) {
            return res.json({ texto: "" });
        }

        console.log("Áudio recebido:", req.file.originalname, req.file.size);

        const transcription = await openai.audio.transcriptions.create({
            file: fs.createReadStream(req.file.path),
            model: "whisper-1",
            language: "pt"
        });

        fs.unlinkSync(req.file.path);

        res.json({
            texto: transcription.text
        });

    } catch (error) {
        console.error("Erro na transcrição:", error);
        res.json({ texto: "" });
    }
});

app.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
});
