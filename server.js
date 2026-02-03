const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

app.use(express.static('public'));

let players = {}; // store moves
let scores = {}; // store scores
const maxRounds = 3;

io.on('connection', socket => {
    console.log('Player connected:', socket.id);

    scores[socket.id] = 0;

    socket.on('playerMove', move => {
        players[socket.id] = move;

        // Only calculate result if 2 players have moved
        if (Object.keys(players).length === 2) {
            const ids = Object.keys(players);
            const p1 = players[ids[0]];
            const p2 = players[ids[1]];
            let roundResult = '';

            if (p1 === p2) {
                roundResult = 'Draw';
            } else if (
                (p1 === 'stone' && p2 === 'scissors') ||
                (p1 === 'paper' && p2 === 'stone') ||
                (p1 === 'scissors' && p2 === 'paper')
            ) {
                roundResult = 'Player 1 Wins';
                scores[ids[0]]++;
            } else {
                roundResult = 'Player 2 Wins';
                scores[ids[1]]++;
            }

            // Send round result and scores to all clients
            io.emit('roundResult', {
                roundResult,
                moves: { [ids[0]]: p1, [ids[1]]: p2 },
                scores,
            });

            // Check if someone reached 2 wins
            const winner = Object.keys(scores).find(id => scores[id] >= 2);
            if (winner) {
                io.emit('gameOver', winner);
                // reset game
                players = {};
                scores = {};
            } else {
                players = {}; // reset moves for next round
            }
        }
    });

    socket.on('disconnect', () => {
        console.log('Player disconnected:', socket.id);
        delete players[socket.id];
        delete scores[socket.id];
        io.emit('resetGame');
    });
});

http.listen(5500, () => console.log('Server running on port 5500'));