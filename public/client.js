const socket = io();

const buttons = document.querySelectorAll('.choices button');
const roundResultEl = document.getElementById('roundResult');
const scoreEl = document.getElementById('score');
const infoEl = document.getElementById('info');
const resetBtn = document.getElementById('reset-btn');

buttons.forEach(btn => {
    btn.addEventListener('click', () => {
        const move = btn.dataset.move;
        infoEl.innerText = `You chose ${move}. Waiting for opponent...`;
        socket.emit('playerMove', move);
    });
});

socket.on('roundResult', data => {
    const moves = Object.values(data.moves);
    roundResultEl.innerText = `${data.roundResult} | Player1: ${moves[0]}, Player2: ${moves[1]}`;
    const scores = Object.values(data.scores);
    scoreEl.innerText = `Player 1: ${scores[0] || 0} | Player 2: ${scores[1] || 0}`;
    infoEl.innerText = 'Select your move!';
});

socket.on('gameOver', winnerId => {
    if (socket.id === winnerId) {
        infoEl.innerText = '🎉 You won the game! Big Win!';
    } else {
        infoEl.innerText = '😢 You lost the game. Big Loss!';
    }
});

socket.on('resetGame', () => {
    infoEl.innerText = 'Game reset. Waiting for players...';
    roundResultEl.innerText = '';
    scoreEl.innerText = 'Player 1: 0 | Player 2: 0';
});

resetBtn.addEventListener('click', () => {
    location.reload(); // reload page to reset
});