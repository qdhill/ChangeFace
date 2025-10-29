let socket = null;
let currentPlayerId = null;
let currentRoomData = null;
let currentGameState = null;
let diceHeld = [false, false, false, false, false];
let hasJoinedRoom = false;

const CATEGORY_NAMES = {
  ones: '1点',
  twos: '2点',
  threes: '3点',
  fours: '4点',
  fives: '5点',
  sixes: '6点',
  threeOfKind: '三条',
  fourOfKind: '四条',
  fullHouse: '葫芦',
  smallStraight: '小顺子',
  largeStraight: '大顺子',
  yatzy: 'Yatzy',
  chance: '机会'
};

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

function getStoredSession(roomId) {
  try {
    const stored = localStorage.getItem('yatzy_sessions');
    const sessions = stored ? JSON.parse(stored) : {};
    return sessions[roomId] || null;
  } catch (err) {
    console.warn('Failed to parse sessions', err);
    return null;
  }
}

function saveSession(roomId, player) {
  if (!roomId || !player || !player.id) return;
  let sessions = {};
  try {
    const stored = localStorage.getItem('yatzy_sessions');
    sessions = stored ? JSON.parse(stored) : {};
  } catch (err) {
    sessions = {};
  }
  sessions[roomId] = {
    playerId: player.id,
    name: player.name
  };
  localStorage.setItem('yatzy_sessions', JSON.stringify(sessions));
  localStorage.setItem('yatzy_display_name', player.name);
}

function removeSession(roomId) {
  if (!roomId) return;
  try {
    const stored = localStorage.getItem('yatzy_sessions');
    if (!stored) return;
    const sessions = JSON.parse(stored);
    if (sessions[roomId]) {
      delete sessions[roomId];
      localStorage.setItem('yatzy_sessions', JSON.stringify(sessions));
    }
  } catch (err) {
    console.warn('Failed to remove session', err);
  }
}

function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showMessage('房间码已复制到剪贴板', 'success');
    }).catch(() => {
      showMessage('复制失败，请手动复制', 'error');
    });
  } else {
    const tempInput = $('<input>');
    $('body').append(tempInput);
    tempInput.val(text).select();
    try {
      document.execCommand('copy');
      showMessage('房间码已复制到剪贴板', 'success');
    } catch (err) {
      showMessage('复制失败，请手动复制', 'error');
    }
    tempInput.remove();
  }
}

function updateWaitingScreen(room) {
  if (!room) return;

  currentRoomData = room;

  const playersList = $('#playersWaitingList');
  playersList.empty();

  room.players.forEach((player) => {
    const playerDiv = $('<div>').addClass('player-item');
    let html = `
      <span class="player-name">${player.name}</span>
      ${player.isHost ? '<span class="host-badge">房主</span>' : ''}
      ${player.online ? '<span class="online-badge">在线</span>' : '<span class="offline-badge">离线</span>'}
    `;
    playerDiv.html(html);
    playersList.append(playerDiv);
  });

  const canStart = room.canStart;
  const isHost = room.players.some(p => p.id === currentPlayerId && p.isHost);

  $('#startGameBtn').prop('disabled', !canStart || !isHost);

  if (room.players.length < 2) {
    $('.hint').text('需要 2 名玩家才能开始');
  } else if (!canStart) {
    $('.hint').text('等待所有玩家在线');
  } else if (!isHost) {
    $('.hint').text('等待房主开始游戏');
  } else {
    $('.hint').text('准备就绪！点击开始游戏');
  }
}

function switchScreen(screenName) {
  $('#waitingScreen').hide();
  $('#gameScreen').hide();
  $('#resultsScreen').hide();

  if (screenName === 'waiting') {
    $('#waitingScreen').show();
  } else if (screenName === 'game') {
    $('#gameScreen').show();
  } else if (screenName === 'results') {
    $('#resultsScreen').show();
  }
}

function getDiceFaceDisplay(value) {
  const faces = ['?', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  return faces[value] || '?';
}

function updateDiceDisplay(dice, held) {
  $('#diceContainer .dice-item').each(function updateItem(idx) {
    const diceValue = dice[idx] || 0;
    const isHeld = held[idx] || false;

    $(this).find('.dice-face').text(getDiceFaceDisplay(diceValue));

    if (isHeld) {
      $(this).addClass('held');
      $(this).find('.dice-hold-btn').text('取消');
    } else {
      $(this).removeClass('held');
      $(this).find('.dice-hold-btn').text('保留');
    }
  });
}

function updateTurnIndicator(game) {
  if (!game || !game.players) return;

  const isMyTurn = game.currentPlayerId === currentPlayerId;
  const currentPlayer = game.players.find(p => p.id === game.currentPlayerId);
  const playerName = currentPlayer ? currentPlayer.name : '未知玩家';

  if (isMyTurn) {
    $('#turnText').html(`<strong>轮到你了！</strong>`);
    $('#turnIndicator').removeClass('opponent-turn').addClass('my-turn');
  } else {
    $('#turnText').html(`等待 <strong>${playerName}</strong> 操作`);
    $('#turnIndicator').removeClass('my-turn').addClass('opponent-turn');
  }
}

function updateRollButton(game) {
  if (!game) return;

  const isMyTurn = game.currentPlayerId === currentPlayerId;
  const canRoll = isMyTurn && game.rollsLeft > 0;

  $('#rollDiceBtn').prop('disabled', !canRoll);
  $('#rollsLeftText').text(`(${3 - game.rollsLeft}/3)`);

  if (game.rollsLeft === 0) {
    $('#rollDiceBtn').text('请选择计分类别');
  } else {
    $('#rollDiceBtn').text('投掷骰子');
  }
}

function updateScorecard(game) {
  if (!game || !game.scores || !game.players) return;

  game.players.forEach((player, pIdx) => {
    const scorecard = game.scores[player.id];
    if (!scorecard) return;

    Object.keys(scorecard).forEach((category) => {
      const value = scorecard[category];
      const cell = $(`.score-cell[data-player="${pIdx}"][data-category="${category}"]`);

      if (cell.length) {
        if (value !== null && value !== undefined) {
          cell.text(value);
          cell.removeClass('available selectable');
          cell.addClass('filled');
        } else {
          cell.text('-');
          cell.removeClass('filled selectable');
          cell.addClass('available');
        }
      }
    });

    $(`.bonus-cell[data-player="${pIdx}"]`).text(scorecard.upperBonus || 0);
    $(`.total-cell[data-player="${pIdx}"]`).html(`<strong>${scorecard.total || 0}</strong>`);
  });

  highlightSelectableCategories(game);
}

function highlightSelectableCategories(game) {
  $('.score-cell').removeClass('selectable clickable-score');

  if (!game || game.gameOver) return;

  const isMyTurn = game.currentPlayerId === currentPlayerId;
  if (!isMyTurn || game.rollsLeft === 3) return;

  const scorecard = game.scores[currentPlayerId];
  if (!scorecard) return;

  const myPlayerIndex = game.players.findIndex(p => p.id === currentPlayerId);
  if (myPlayerIndex === -1) return;

  Object.keys(CATEGORY_NAMES).forEach((category) => {
    if (scorecard[category] === null || scorecard[category] === undefined) {
      const cell = $(`.score-cell[data-player="${myPlayerIndex}"][data-category="${category}"]`);
      cell.addClass('selectable clickable-score');
    }
  });
}

function updatePlayersDisplay(game) {
  if (!game || !game.players) return;

  game.players.forEach((player, idx) => {
    const card = $(`#player${idx + 1}Card`);
    if (card.length === 0) return;

    card.find('.player-name').text(player.name);

    const scorecard = game.scores[player.id];
    const total = scorecard ? scorecard.total || 0 : 0;
    card.find('.score-value').text(total);

    if (game.currentPlayerId === player.id) {
      card.addClass('active-player');
      card.find('.player-status').text('🎯').attr('title', '当前回合');
    } else {
      card.removeClass('active-player');
      card.find('.player-status').text('').attr('title', '');
    }

    if (player.id === currentPlayerId) {
      card.addClass('my-card');
    }
  });
}

function updateGameScreen(game) {
  if (!game) return;

  currentGameState = game;
  diceHeld = game.diceHeld || [false, false, false, false, false];

  updateDiceDisplay(game.dice, game.diceHeld);
  updateTurnIndicator(game);
  updateRollButton(game);
  updateScorecard(game);
  updatePlayersDisplay(game);

  switchScreen('game');
}

function showGameResults(game) {
  if (!game || !game.winners) return;

  currentGameState = game;

  const winners = game.winners;
  let titleText = '游戏结束';

  if (winners.isTie) {
    titleText = '平局！';
  } else if (winners.winnerIds.includes(currentPlayerId)) {
    titleText = '🎉 你赢了！';
  } else {
    titleText = '游戏结束';
  }

  $('#resultsTitle').text(titleText);

  const finalScoresDiv = $('#finalScores');
  finalScoresDiv.empty();

  game.players.forEach((player) => {
    const scorecard = game.scores[player.id];
    const total = scorecard ? scorecard.total || 0 : 0;
    const isWinner = winners.winnerIds.includes(player.id);

    const playerResultDiv = $('<div>').addClass('player-result');
    if (isWinner) {
      playerResultDiv.addClass('winner');
    }

    playerResultDiv.html(`
      <div class="player-result-name">${player.name} ${isWinner ? '👑' : ''}</div>
      <div class="player-result-score">${total} 分</div>
    `);

    finalScoresDiv.append(playerResultDiv);
  });

  switchScreen('results');
}

function attemptJoinRoom() {
  if (hasJoinedRoom) return;

  const session = getStoredSession(window.ROOM_ID);
  if (session && session.playerId) {
    currentPlayerId = session.playerId;
    socket.emit('joinRoom', {
      roomId: window.ROOM_ID,
      playerId: session.playerId,
      name: session.name
    }, handleJoinResponse);
  } else {
    $('#joinPlayerName').val(localStorage.getItem('yatzy_display_name') || '');
    $('#joinOverlay').show();
  }
}

function handleJoinResponse(response) {
  if (response && response.success && response.player) {
    hasJoinedRoom = true;
    currentPlayerId = response.player.id;
    saveSession(window.ROOM_ID, response.player);
    $('#joinOverlay').hide();

    if (response.room) {
      currentRoomData = response.room;
    }

    diceHeld = [false, false, false, false, false];

    if (response.game) {
      currentGameState = response.game;
    }

    if (response.room) {
      if (response.room.status === 'waiting') {
        updateWaitingScreen(response.room);
        switchScreen('waiting');
      } else if (response.room.status === 'playing' && response.game) {
        updateGameScreen(response.game);
      } else if (response.room.status === 'finished' && response.game) {
        showGameResults(response.game);
      }
    }
  } else {
    hasJoinedRoom = false;
    removeSession(window.ROOM_ID);
    $('#joinOverlay').show();
    showMessage((response && response.message) || '加入房间失败', 'error');
  }
}

function initSocket() {
  socket = io();

  socket.on('connect', () => {
    console.log('Socket connected');
    attemptJoinRoom();
  });

  socket.on('room:update', (room) => {
    console.log('Room update', room);
    currentRoomData = room;

    if (room.status === 'waiting') {
      updateWaitingScreen(room);
    }
  });

  socket.on('game:state', (game) => {
    console.log('Game state', game);
    updateGameScreen(game);
  });

  socket.on('game:ended', (game) => {
    console.log('Game ended', game);
    showGameResults(game);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
    hasJoinedRoom = false;
    showMessage('与服务器断开连接，正在尝试重连...', 'warning');
  });
}

function rollDice() {
  if (!hasJoinedRoom) {
    showMessage('请先加入房间', 'warning');
    return;
  }

  if (!socket || !socket.connected) {
    showMessage('未连接到服务器', 'error');
    return;
  }

  socket.emit('rollDice', (response) => {
    if (response && response.success) {
      console.log('Dice rolled', response);
    } else {
      showMessage((response && response.message) || '投掷失败', 'error');
    }
  });
}

function toggleDiceHold(index) {
  if (!hasJoinedRoom) {
    showMessage('请先加入房间', 'warning');
    return;
  }

  if (!currentGameState || currentGameState.currentPlayerId !== currentPlayerId) {
    return;
  }

  if (currentGameState.rollsLeft === 3) {
    showMessage('请先投掷骰子', 'warning');
    return;
  }

  diceHeld[index] = !diceHeld[index];
  updateDiceDisplay(currentGameState.dice, diceHeld);

  socket.emit('selectDice', { heldDice: diceHeld }, (response) => {
    if (response && response.success) {
      console.log('Dice selection updated', response);
    } else {
      diceHeld[index] = !diceHeld[index];
      updateDiceDisplay(currentGameState.dice, diceHeld);
      showMessage((response && response.message) || '选择失败', 'error');
    }
  });
}

function selectCategory(category) {
  if (!hasJoinedRoom) {
    showMessage('请先加入房间', 'warning');
    return;
  }

  if (!socket || !socket.connected) {
    showMessage('未连接到服务器', 'error');
    return;
  }

  if (!currentGameState || currentGameState.currentPlayerId !== currentPlayerId) {
    showMessage('还没轮到你', 'warning');
    return;
  }

  if (currentGameState.rollsLeft === 3) {
    showMessage('请先投掷骰子', 'warning');
    return;
  }

  socket.emit('scoreChoice', { category }, (response) => {
    if (response && response.success) {
      console.log('Category scored', response);
    } else {
      showMessage((response && response.message) || '计分失败', 'error');
    }
  });
}

function startGame() {
  if (!hasJoinedRoom) {
    showMessage('请先加入房间', 'warning');
    return;
  }

  if (!socket || !socket.connected) {
    showMessage('未连接到服务器', 'error');
    return;
  }

  $('#startGameBtn').prop('disabled', true).text('开始中...');

  socket.emit('startGame', (response) => {
    if (response && response.success) {
      console.log('Game started', response);
    } else {
      $('#startGameBtn').prop('disabled', false).text('开始游戏');
      showMessage((response && response.message) || '开始游戏失败', 'error');
    }
  });
}

function leaveRoom() {
  removeSession(window.ROOM_ID);
  hasJoinedRoom = false;
  if (socket && socket.connected) {
    socket.emit('leaveRoom');
  }
  window.location.href = '/game';
}

$(document).ready(() => {
  $('#copyRoomCodeBtn').on('click', () => {
    copyToClipboard(window.ROOM_ID);
  });

  $('#copyCodeBtn').on('click', () => {
    copyToClipboard(window.ROOM_ID);
  });

  $('#joinRoomButton').on('click', () => {
    const name = $('#joinPlayerName').val().trim() || '玩家';
    localStorage.setItem('yatzy_display_name', name);
    
    if (socket && socket.connected) {
      $('#joinRoomButton').prop('disabled', true).text('加入中...');
      socket.emit('joinRoom', {
        roomId: window.ROOM_ID,
        name
      }, (response) => {
        $('#joinRoomButton').prop('disabled', false).text('加入房间');
        if (response && response.success && response.player) {
          saveSession(window.ROOM_ID, response.player);
          handleJoinResponse(response);
        } else {
          showMessage((response && response.message) || '加入房间失败', 'error');
        }
      });
    } else {
      showMessage('未连接到服务器', 'error');
    }
  });

  $('#joinPlayerName').on('keypress', (e) => {
    if (e.which === 13) {
      $('#joinRoomButton').click();
    }
  });

  $('#startGameBtn').on('click', startGame);

  $('#rollDiceBtn').on('click', rollDice);

  $('#diceContainer').on('click', '.dice-hold-btn', function handleDiceClick(e) {
    e.stopPropagation();
    const index = parseInt($(this).closest('.dice-item').data('index'), 10);
    toggleDiceHold(index);
  });

  $('#scorecardTable').on('click', '.clickable-score', function handleScoreClick() {
    const category = $(this).data('category');
    selectCategory(category);
  });

  $('#newGameBtn').on('click', () => {
    window.location.reload();
  });

  $('#backToLobbyBtn').on('click', leaveRoom);

  if (window.INITIAL_ROOM) {
    currentRoomData = window.INITIAL_ROOM;
    if (currentRoomData.status === 'waiting') {
      switchScreen('waiting');
    }
  }

  if (window.INITIAL_GAME) {
    currentGameState = window.INITIAL_GAME;
    if (currentGameState.status === 'playing') {
      switchScreen('game');
    } else if (currentGameState.status === 'finished') {
      showGameResults(currentGameState);
    }
  }

  initSocket();
});
