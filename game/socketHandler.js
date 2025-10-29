const GameManager = require('./gameManager');

function setupSocketHandlers(io) {
  const gameManager = new GameManager(io);

  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);

    gameManager.emitLobbyUpdate();

    socket.on('createRoom', (payload, callback) => {
      try {
        const result = gameManager.createRoom(socket, payload);
        if (callback) callback(result);
      } catch (error) {
        console.error('Error creating room:', error);
        if (callback) callback({ success: false, message: '创建房间失败' });
      }
    });

    socket.on('joinRoom', (payload, callback) => {
      try {
        const result = gameManager.joinRoom(socket, payload);
        if (callback) callback(result);
      } catch (error) {
        console.error('Error joining room:', error);
        if (callback) callback({ success: false, message: '加入房间失败' });
      }
    });

    socket.on('startGame', (callback) => {
      try {
        const result = gameManager.startGame(socket);
        if (callback) callback(result);
      } catch (error) {
        console.error('Error starting game:', error);
        if (callback) callback({ success: false, message: '开始游戏失败' });
      }
    });

    socket.on('rollDice', (callback) => {
      try {
        const result = gameManager.rollDice(socket);
        if (callback) callback(result);
      } catch (error) {
        console.error('Error rolling dice:', error);
        if (callback) callback({ success: false, message: '投掷骰子失败' });
      }
    });

    socket.on('selectDice', (payload, callback) => {
      try {
        const result = gameManager.selectDice(socket, payload);
        if (callback) callback(result);
      } catch (error) {
        console.error('Error selecting dice:', error);
        if (callback) callback({ success: false, message: '选择骰子失败' });
      }
    });

    socket.on('scoreChoice', (payload, callback) => {
      try {
        const result = gameManager.scoreCategory(socket, payload);
        if (callback) callback(result);
      } catch (error) {
        console.error('Error scoring category:', error);
        if (callback) callback({ success: false, message: '计分失败' });
      }
    });

    socket.on('leaveRoom', (callback) => {
      try {
        const result = gameManager.leaveRoom(socket);
        if (callback) callback(result);
      } catch (error) {
        console.error('Error leaving room:', error);
        if (callback) callback({ success: false, message: '离开房间失败' });
      }
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
      try {
        gameManager.handleDisconnect(socket.id);
      } catch (error) {
        console.error('Error handling disconnect:', error);
      }
    });
  });

  return gameManager;
}

module.exports = { setupSocketHandlers };
