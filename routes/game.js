const express = require('express');
const router = express.Router();

function getDefaultLobbyStats() {
  return {
    rooms: 0,
    players: 0,
    activeGames: 0,
    waitingRooms: 0,
    onlinePlayers: 0
  };
}

router.get('/', function(req, res, next) {
  const manager = req.app.locals.gameManager;
  const lobbyStats = manager ? manager.getLobbyStats() : getDefaultLobbyStats();
  res.render('game-lobby', {
    title: 'Yatzy Online - 游戏大厅',
    lobbyStats
  });
});

router.get('/room/:roomId', function(req, res, next) {
  const roomId = req.params.roomId.toUpperCase();
  const manager = req.app.locals.gameManager;
  const lobbyStats = manager ? manager.getLobbyStats() : getDefaultLobbyStats();
  const roomSnapshot = manager ? manager.getRoomSnapshot(roomId) : null;
  const gameSnapshot = manager ? manager.getGameSnapshot(roomId) : null;

  res.render('game-room', {
    title: 'Yatzy Online - 游戏房间',
    roomId,
    lobbyStats,
    roomSnapshot,
    gameSnapshot
  });
});

module.exports = router;
