const express = require('express');
const multer = require('multer');
const { createCanvas, loadImage } = require('canvas');
const path = require('path');
const fs = require('fs');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(express.static('public'));

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.post('/generate', upload.single('photo'), async (req, res) => {
    try {
        const canvas = createCanvas(2000, 2000);
        const ctx = canvas.getContext('2d');
        const template = await loadImage(path.join(__dirname, 'public', 'templatejree.png'));
        const userPhoto = await loadImage(req.file.path);

        ctx.drawImage(template, 0, 0, 2000, 2000);
        const size = 765, x = 618, y = 632;
        const radius = size / 2;
        const centerX = x + radius, centerY = y + radius;

        ctx.save();
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2, true);
        ctx.clip();

        const aspect = userPhoto.width / userPhoto.height;
        let dW, dH, oX, oY;
        if (aspect > 1) { dH = size; dW = size * aspect; oX = x - (dW - size) / 2; oY = y; }
        else { dW = size; dH = size / aspect; oX = x; oY = y - (dH - size) / 2; }

        ctx.drawImage(userPhoto, oX, oY, dW, dH);
        ctx.restore();

        const buffer = canvas.toBuffer('image/png');
        fs.unlinkSync(req.file.path);
        res.set('Content-Type', 'image/png');
        res.send(buffer);
    } catch (e) { res.status(500).send("Erreur"); }
});

// Utilisation du port dynamique pour la mise en ligne
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Serveur prêt sur le port ${PORT}`));
