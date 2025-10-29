const { YatzyGame, CATEGORY_KEYS } = require('./gameLogic');

const MAX_PLAYERS = 2;

function generateId(prefix) {
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  const timestamp = Date.now().toString(36).toUpperCase();
  return `${prefix}${timestamp}${random}`;
}

function sanitizeName(name, fallback = 'Player') {
  if (!name) {
    return fallback;
  }
  const trimmed = String(name).trim();
  if (!trimmed) {
    return fallback;
  }
  return trimmed.substring(0, 20);
}

class GameManager {
  constructor(io) {
    this.io = io;
    this.rooms = new Map();
    this.playerToRoom = new Map();
    this.socketToPlayer = new Map();
  }

  generateRoomCode(length = 5) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < length; i += 1) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    if (this.rooms.has(code)) {
      return this.generateRoomCode(length);
    }
    return code;
  }

  createPlayer(name, index = 0) {
    return {
      id: generateId('P'),
      name: sanitizeName(name, `Player ${index + 1}`),
      online: true,
      socketId: null,
      joinedAt: Date.now(),
      lastSeen: Date.now()
    };
  }

  attachSocket(socket, room, player) {
    if (!room || !player) return;

    if (player.socketId && player.socketId !== socket.id) {
      this.socketToPlayer.delete(player.socketId);
    }

    player.socketId = socket.id;
    player.online = true;
    player.lastSeen = Date.now();

    socket.join(room.id);
    this.socketToPlayer.set(socket.id, { roomId: room.id, playerId: player.id });
    this.playerToRoom.set(player.id, room.id);
  }

  getPlayerContext(socketId) {
    const mapping = this.socketToPlayer.get(socketId);
    if (!mapping) {
      return null;
    }
    const room = this.rooms.get(mapping.roomId);
    if (!room) {
      return null;
    }

    const player = room.players.find(p => p.id === mapping.playerId);
    if (!player) {
      return null;
    }

    return { room, player };
  }

  createRoom(socket, payload = {}) {
    const hostName = sanitizeName(payload.name, 'Host');
    const roomId = this.generateRoomCode();
    const host = this.createPlayer(hostName, 0);

    const room = {
      id: roomId,
      status: 'waiting',
      hostId: host.id,
      players: [host],
      game: null,
      createdAt: Date.now(),
      startedAt: null,
      finishedAt: null,
      finishedReason: null
    };

    this.rooms.set(roomId, room);
    this.attachSocket(socket, room, host);
    this.emitRoomUpdate(room);

    return {
      success: true,
      room: this.serializeRoom(room),
      player: this.serializePlayer(room, host)
    };
  }

  joinRoom(socket, payload = {}) {
    const roomId = (payload.roomId || '').toString().trim().toUpperCase();
    const incomingPlayerId = payload.playerId;
    const name = sanitizeName(payload.name);
    const room = this.rooms.get(roomId);

    if (!room) {
      return { success: false, message: '房间不存在' };
    }

    if (incomingPlayerId) {
      const player = room.players.find(p => p.id === incomingPlayerId);
      if (!player) {
        return { success: false, message: '玩家信息无效' };
      }
      this.attachSocket(socket, room, player);
      this.emitRoomUpdate(room);
      if (room.game) {
        this.emitGameState(room);
      }
      return {
        success: true,
        room: this.serializeRoom(room),
        player: this.serializePlayer(room, player),
        game: room.game ? this.serializeGameState(room) : null
      };
    }

    if (room.status !== 'waiting') {
      return { success: false, message: '游戏已经开始，无法加入' };
    }

    if (room.players.length >= MAX_PLAYERS) {
      return { success: false, message: '房间人数已满' };
    }

    const player = this.createPlayer(name || `Player ${room.players.length + 1}`, room.players.length);
    room.players.push(player);
    room.updatedAt = Date.now();

    this.attachSocket(socket, room, player);
    this.emitRoomUpdate(room);

    return {
      success: true,
      room: this.serializeRoom(room),
      player: this.serializePlayer(room, player)
    };
  }

  startGame(socket) {
    const context = this.getPlayerContext(socket.id);
    if (!context) {
      return { success: false, message: '未找到玩家所在房间' };
    }

    const { room, player } = context;

    if (room.status !== 'waiting') {
      return { success: false, message: '游戏已经开始' };
    }

    if (room.hostId !== player.id) {
      return { success: false, message: '只有房主可以开始游戏' };
    }

    if (room.players.length !== MAX_PLAYERS) {
      return { success: false, message: '需要两名玩家才能开始' };
    }

    const allOnline = room.players.every(p => p.online);
    if (!allOnline) {
      return { success: false, message: '所有玩家需要在线才能开始' };
    }

    room.status = 'playing';
    room.startedAt = Date.now();
    room.finishedAt = null;
    room.finishedReason = null;

    const gamePlayers = room.players.map(p => ({ id: p.id, name: p.name }));
    room.game = new YatzyGame(room.id, gamePlayers);

    this.emitRoomUpdate(room);
    this.emitGameState(room);

    return { success: true, game: this.serializeGameState(room) };
  }

  rollDice(socket) {
    const context = this.getPlayerContext(socket.id);
    if (!context) {
      return { success: false, message: '未找到玩家所在房间' };
    }

    const { room, player } = context;

    if (room.status !== 'playing' || !room.game) {
      return { success: false, message: '游戏尚未开始' };
    }

    const currentPlayer = room.game.getCurrentPlayer();
    if (!currentPlayer || currentPlayer.id !== player.id) {
      return { success: false, message: '还没轮到你' };
    }

    const result = room.game.rollDice();
    if (result.success) {
      this.emitGameState(room);
    }

    return result;
  }

  selectDice(socket, payload = {}) {
    const context = this.getPlayerContext(socket.id);
    if (!context) {
      return { success: false, message: '未找到玩家所在房间' };
    }

    const { room, player } = context;
    if (room.status !== 'playing' || !room.game) {
      return { success: false, message: '游戏尚未开始' };
    }

    const currentPlayer = room.game.getCurrentPlayer();
    if (!currentPlayer || currentPlayer.id !== player.id) {
      return { success: false, message: '还没轮到你' };
    }

    const heldArray = Array.isArray(payload.heldDice)
      ? payload.heldDice
      : [false, false, false, false, false];
    const result = room.game.setHeldDice(heldArray);
    if (result.success) {
      this.emitGameState(room);
    }
    return result;
  }

  scoreCategory(socket, payload = {}) {
    const context = this.getPlayerContext(socket.id);
    if (!context) {
      return { success: false, message: '未找到玩家所在房间' };
    }

    const { room, player } = context;
    if (room.status !== 'playing' || !room.game) {
      return { success: false, message: '游戏尚未开始' };
    }

    const category = payload.category;
    const result = room.game.scoreCategory(player.id, category);

    if (result.success) {
      if (room.game.gameOver) {
        room.status = 'finished';
        room.finishedAt = Date.now();
        room.finishedReason = 'completed';
        this.emitRoomUpdate(room);
        this.emitGameState(room);
        this.emitGameEnded(room);
      } else {
        this.emitGameState(room);
      }
    }

    return result;
  }

  leaveRoom(socket) {
    const context = this.getPlayerContext(socket.id);
    if (!context) {
      return { success: false, message: '玩家不在房间中' };
    }

    const { room, player } = context;
    this.removePlayerFromRoom(room, player, { forfeit: room.status === 'playing' });
    this.socketToPlayer.delete(socket.id);
    socket.leave(room.id);

    return { success: true };
  }

  removePlayerFromRoom(room, player, options = {}) {
    const { forfeit = false } = options;

    this.playerToRoom.delete(player.id);
    if (player.socketId) {
      this.socketToPlayer.delete(player.socketId);
    }

    room.players = room.players.filter(p => p.id !== player.id);

    if (room.players.length === 0) {
      this.rooms.delete(room.id);
      this.emitLobbyUpdate();
      return;
    }

    if (room.hostId === player.id) {
      room.hostId = room.players[0].id;
    }

    if (forfeit && room.game) {
      room.status = 'finished';
      room.finishedAt = Date.now();
      room.finishedReason = 'player_left';
      room.game.gameOver = true;
      room.game.winnerIds = room.players.map(p => p.id);
      this.emitGameEnded(room);
    }

    this.emitRoomUpdate(room);
    if (room.game) {
      this.emitGameState(room);
    }
  }

  handleDisconnect(socketId) {
    const context = this.getPlayerContext(socketId);
    if (!context) {
      this.socketToPlayer.delete(socketId);
      return;
    }

    const { room, player } = context;
    if (player.socketId === socketId) {
      player.online = false;
      player.socketId = null;
      player.lastSeen = Date.now();
    }

    this.socketToPlayer.delete(socketId);
    this.emitRoomUpdate(room);
  }

  emitLobbyUpdate() {
    this.io.emit('lobby:update', this.getLobbyStats());
  }

  emitRoomUpdate(room) {
    if (!room) return;
    this.emitLobbyUpdate();
    this.io.to(room.id).emit('room:update', this.serializeRoom(room));
  }

  emitGameState(room) {
    if (!room || !room.game) return;
    this.io.to(room.id).emit('game:state', this.serializeGameState(room));
  }

  emitGameEnded(room) {
    if (!room || !room.game) return;
    this.io.to(room.id).emit('game:ended', this.serializeGameState(room));
  }

  serializePlayer(room, player) {
    return {
      id: player.id,
      name: player.name,
      online: Boolean(player.online),
      isHost: room.hostId === player.id,
      joinedAt: player.joinedAt,
      lastSeen: player.lastSeen
    };
  }

  serializeRoom(room) {
    return {
      id: room.id,
      status: room.status,
      hostId: room.hostId,
      players: room.players.map(player => this.serializePlayer(room, player)),
      createdAt: room.createdAt,
      startedAt: room.startedAt,
      finishedAt: room.finishedAt,
      finishedReason: room.finishedReason,
      canStart:
        room.status === 'waiting' &&
        room.players.length === MAX_PLAYERS &&
        room.players.every(p => p.online)
    };
  }

  serializeGameState(room) {
    if (!room || !room.game) {
      return null;
    }

    const gameState = room.game.getState();
    return {
      roomId: room.id,
      status: room.status,
      currentPlayerId: gameState.currentPlayerId,
      dice: gameState.dice,
      diceHeld: gameState.diceHeld,
      rollsLeft: gameState.rollsLeft,
      scores: gameState.scores,
      gameOver: gameState.gameOver,
      winners: gameState.winners,
      players: room.players.map(player => this.serializePlayer(room, player)),
      categories: CATEGORY_KEYS
    };
  }

  getRoomSnapshot(roomId) {
    if (!roomId) {
      return null;
    }
    const key = roomId.toString().trim().toUpperCase();
    const room = this.rooms.get(key);
    if (!room) {
      return null;
    }
    return this.serializeRoom(room);
  }

  getGameSnapshot(roomId) {
    if (!roomId) {
      return null;
    }
    const key = roomId.toString().trim().toUpperCase();
    const room = this.rooms.get(key);
    if (!room || !room.game) {
      return null;
    }
    return this.serializeGameState(room);
  }

  getLobbyStats() {
    let totalPlayers = 0;
    let activeGames = 0;
    let waitingRooms = 0;
    let onlinePlayers = 0;

    this.rooms.forEach(room => {
      totalPlayers += room.players.length;
      if (room.status === 'playing') {
        activeGames += 1;
      }
      if (room.status === 'waiting') {
        waitingRooms += 1;
      }
      room.players.forEach(player => {
        if (player.online) {
          onlinePlayers += 1;
        }
      });
    });

    return {
      rooms: this.rooms.size,
      players: totalPlayers,
      activeGames,
      waitingRooms,
      onlinePlayers
    };
  }
}

module.exports = GameManager;
