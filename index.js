import makeWASocket, { useMultiFileAuthState, DisconnectReason } from "@whiskeysockets/baileys"
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = Baileys
import qrcode from "qrcode-terminal"
import { exec } from "child_process"
import fs from "fs"

const { state, saveCreds } = await useMultiFileAuthState("auth")
const sock = makeWASocket({ auth: state })
sock.ev.on("creds.update", saveCreds)

sock.ev.on("connection.update", (update) => {
  const { connection, qr } = update
  if (qr) qrcode.generate(qr, { small: true })
  if (connection === "open") console.log("CHAMMAxBOT වැඩ කරනවා බො! 🔥")
})

sock.ev.on("messages.upsert", async ({ messages }) => {
  const msg = messages[0]
  if (!msg.message) return
  const from = msg.key.remoteJid
  const text = msg.message.conversation || msg.message.extendedTextMessage?.text || ""

  if (text === ".menu") {
    await sock.sendMessage(from, { text: "*CHAMMAxBOT* 🔥\n\n.trailer <නම> - Trailer File එක Direct\n.song <නම> - Song File එක Direct\n\nChamma Official ♡" })
  }

  if (text.startsWith(".trailer ")) {
    const query = text.replace(".trailer ", "") + " trailer"
    await sock.sendMessage(from, { text: "🎬 Trailer එක එවනවා බො..." })
    const file = "trailer.mp4"
    exec(`npx -y yt-dlp -f "best[height<=480]" -o "${file}" "ytsearch1:${query}"`, async (err) => {
      if (err) return sock.sendMessage(from, { text: "❌ Error බො!" })
      await sock.sendMessage(from, { video: fs.readFileSync(file), caption: "CHAMMAxBOT Trailer 🔥", fileName: "trailer.mp4" })
      fs.unlinkSync(file)
    })
  }

  if (text.startsWith(".song ")) {
    const query = text.replace(".song ", "")
    await sock.sendMessage(from, { text: "🎵 Song එක එවනවා බො..." })
    const file = "song.mp3"
    exec(`npx -y yt-dlp -x --audio-format mp3 -o "${file}" "ytsearch1:${query}"`, async (err) => {
      if (err) return sock.sendMessage(from, { text: "❌ Error බො!" })
      await sock.sendMessage(from, { audio: fs.readFileSync(file), mimetype: "audio/mpeg", fileName: "song.mp3" })
      fs.unlinkSync(file)
    })
  }
})
