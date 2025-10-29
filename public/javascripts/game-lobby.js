let socket = null;

function showMessage(message, type = 'info') {
  const messageArea = $('#messageArea');
  const messageDiv = $('<div>')
    .addClass(`message message-${type}`)
    .text(message);

  messageArea.append(messageDiv);

  setTimeout(() => {
    messageDiv.fadeOut(300, function remove() {
      $(this).remove();
    });
  }, 3000);
}

function updateLobbyStats(stats) {
  if (!stats) return;
  $('#onlinePlayersCount').text(stats.onlinePlayers ?? '-');
  $('#activeGamesCount').text(stats.activeGames ?? '-');
  $('#waitingRoomsCount').text(stats.waitingRooms ?? '-');
}

function getStoredSessions() {
  try {
    const stored = localStorage.getItem('yatzy_sessions');
    return stored ? JSON.parse(stored) : {};
  } catch (err) {
    console.warn('Failed to parse stored sessions', err);
    return {};
  }
}

function savePlayerSession(roomId, player) {
  if (!roomId || !player || !player.id) return;
  const sessions = getStoredSessions();
  sessions[roomId] = {
    playerId: player.id,
    name: player.name
  };
  localStorage.setItem('yatzy_sessions', JSON.stringify(sessions));
  localStorage.setItem('yatzy_display_name', player.name);
}

function initSocket() {
  socket = io();

  socket.on('connect', () => {
    console.log('Connected to server');
  });

  socket.on('lobby:update', (stats) => {
    updateLobbyStats(stats);
  });

  socket.on('disconnect', () => {
    console.log('Disconnected from server');
  });
}

function lockButtons(lock) {
  $('#createRoomBtn').prop('disabled', lock);
  $('#joinRoomBtn').prop('disabled', lock);
}

function createRoom() {
  const playerName = $('#playerName').val().trim() || '玩家';
  localStorage.setItem('yatzy_display_name', playerName);

  if (!socket || !socket.connected) {
    showMessage('未连接到服务器，请刷新页面重试', 'error');
    return;
  }

  lockButtons(true);
  $('#createRoomBtn').text('创建中...');

  socket.emit('createRoom', { name: playerName }, (response) => {
    lockButtons(false);
    $('#createRoomBtn').text('创建新游戏');

    if (response && response.success && response.room && response.player) {
      savePlayerSession(response.room.id, response.player);
      window.location.href = `/game/room/${response.room.id}`;
    } else {
      showMessage((response && response.message) || '创建房间失败', 'error');
    }
  });
}

function joinRoom() {
  const roomCode = $('#roomCode').val().trim().toUpperCase();
  const playerName = $('#playerName').val().trim() || '玩家';
  localStorage.setItem('yatzy_display_name', playerName);

  if (!roomCode) {
    showMessage('请输入房间码', 'warning');
    return;
  }

  if (!socket || !socket.connected) {
    showMessage('未连接到服务器，请刷新页面重试', 'error');
    return;
  }

  lockButtons(true);
  $('#joinRoomBtn').text('加入中...');

  socket.emit('joinRoom', { roomId: roomCode, name: playerName }, (response) => {
    lockButtons(false);
    $('#joinRoomBtn').text('加入游戏');

    if (response && response.success && response.room && response.player) {
      savePlayerSession(response.room.id, response.player);
      window.location.href = `/game/room/${response.room.id}`;
    } else {
      showMessage((response && response.message) || '加入房间失败', 'error');
    }
  });
}

$(document).ready(() => {
  if (window.INITIAL_LOBBY_STATS) {
    updateLobbyStats(window.INITIAL_LOBBY_STATS);
  }

  const storedName = localStorage.getItem('yatzy_display_name');
  if (storedName) {
    $('#playerName').val(storedName);
  }

  initSocket();

  $('#createRoomBtn').on('click', createRoom);
  $('#joinRoomBtn').on('click', joinRoom);

  $('#roomCode').on('keypress', (e) => {
    if (e.which === 13) {
      joinRoom();
    }
  });

  $('#roomCode').on('input', function formatInput() {
    this.value = this.value.toUpperCase();
  });

  $('#playerName').on('keypress', (e) => {
    if (e.which === 13) {
      createRoom();
    }
  });
});
