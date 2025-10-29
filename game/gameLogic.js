const CATEGORY_KEYS = [
  'ones',
  'twos',
  'threes',
  'fours',
  'fives',
  'sixes',
  'threeOfKind',
  'fourOfKind',
  'fullHouse',
  'smallStraight',
  'largeStraight',
  'yatzy',
  'chance'
];

class YatzyGame {
  constructor(roomId, players) {
    this.roomId = roomId;
    this.players = players;
    this.currentPlayerIndex = Math.floor(Math.random() * players.length);
    this.dice = [0, 0, 0, 0, 0];
    this.diceHeld = [false, false, false, false, false];
    this.rollsLeft = 3;
    this.gameOver = false;
    this.winnerIds = [];

    this.scores = {};
    players.forEach(player => {
      this.scores[player.id] = this.createEmptyScorecard();
    });
  }

  createEmptyScorecard() {
    return {
      ones: null,
      twos: null,
      threes: null,
      fours: null,
      fives: null,
      sixes: null,
      threeOfKind: null,
      fourOfKind: null,
      fullHouse: null,
      smallStraight: null,
      largeStraight: null,
      yatzy: null,
      chance: null,
      upperBonus: 0,
      upperTotal: 0,
      lowerTotal: 0,
      total: 0
    };
  }

  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  rollDice() {
    if (this.gameOver) {
      return { success: false, message: 'Game is over' };
    }

    if (this.rollsLeft <= 0) {
      return { success: false, message: 'No rolls left' };
    }

    for (let i = 0; i < 5; i++) {
      if (!this.diceHeld[i]) {
        this.dice[i] = Math.floor(Math.random() * 6) + 1;
      }
    }

    this.rollsLeft -= 1;
    return { success: true, dice: [...this.dice], rollsLeft: this.rollsLeft };
  }

  setHeldDice(heldArray) {
    if (!Array.isArray(heldArray) || heldArray.length !== 5) {
      return { success: false, message: 'Invalid dice selection' };
    }

    this.diceHeld = heldArray.map(value => value === true || value === 'true' || value === 1 || value === '1');
    return { success: true, diceHeld: [...this.diceHeld] };
  }

  calculateScore(category, dice = this.dice) {
    const counts = [0, 0, 0, 0, 0, 0, 0];
    dice.forEach(die => counts[die] += 1);

    switch (category) {
      case 'ones':
        return counts[1] * 1;
      case 'twos':
        return counts[2] * 2;
      case 'threes':
        return counts[3] * 3;
      case 'fours':
        return counts[4] * 4;
      case 'fives':
        return counts[5] * 5;
      case 'sixes':
        return counts[6] * 6;
      case 'threeOfKind':
        for (let i = 1; i <= 6; i += 1) {
          if (counts[i] >= 3) {
            return dice.reduce((sum, die) => sum + die, 0);
          }
        }
        return 0;
      case 'fourOfKind':
        for (let i = 1; i <= 6; i += 1) {
          if (counts[i] >= 4) {
            return dice.reduce((sum, die) => sum + die, 0);
          }
        }
        return 0;
      case 'fullHouse': {
        let hasThree = false;
        let hasTwo = false;
        for (let i = 1; i <= 6; i += 1) {
          if (counts[i] === 3) hasThree = true;
          if (counts[i] === 2) hasTwo = true;
        }
        return hasThree && hasTwo ? 25 : 0;
      }
      case 'smallStraight': {
        const patterns = [
          [1, 2, 3, 4],
          [2, 3, 4, 5],
          [3, 4, 5, 6]
        ];
        const hasPattern = patterns.some(pattern =>
          pattern.every(num => counts[num] >= 1)
        );
        return hasPattern ? 30 : 0;
      }
      case 'largeStraight': {
        const patterns = [
          [1, 2, 3, 4, 5],
          [2, 3, 4, 5, 6]
        ];
        const hasPattern = patterns.some(pattern =>
          pattern.every(num => counts[num] >= 1)
        );
        return hasPattern ? 40 : 0;
      }
      case 'yatzy':
        return counts.some(count => count === 5) ? 50 : 0;
      case 'chance':
        return dice.reduce((sum, die) => sum + die, 0);
      default:
        return 0;
    }
  }

  scoreCategory(playerId, category) {
    if (this.gameOver) {
      return { success: false, message: 'Game is over' };
    }

    const player = this.getCurrentPlayer();
    if (!player || player.id !== playerId) {
      return { success: false, message: 'Not your turn' };
    }

    if (this.rollsLeft === 3) {
      return { success: false, message: 'Roll the dice first' };
    }

    if (!CATEGORY_KEYS.includes(category)) {
      return { success: false, message: 'Invalid category' };
    }

    const scorecard = this.scores[playerId];
    if (!scorecard || scorecard[category] !== null) {
      return { success: false, message: 'Category already used' };
    }

    const score = this.calculateScore(category);
    scorecard[category] = score;

    this.calculateTotals(playerId);
    this.advanceTurn();
    this.evaluateGameOver();

    return { success: true, scorecard: this.scores[playerId] };
  }

  calculateTotals(playerId) {
    const scorecard = this.scores[playerId];
    if (!scorecard) return;

    const upperTotal =
      (scorecard.ones || 0) +
      (scorecard.twos || 0) +
      (scorecard.threes || 0) +
      (scorecard.fours || 0) +
      (scorecard.fives || 0) +
      (scorecard.sixes || 0);

    const lowerTotal =
      (scorecard.threeOfKind || 0) +
      (scorecard.fourOfKind || 0) +
      (scorecard.fullHouse || 0) +
      (scorecard.smallStraight || 0) +
      (scorecard.largeStraight || 0) +
      (scorecard.yatzy || 0) +
      (scorecard.chance || 0);

    scorecard.upperTotal = upperTotal;
    scorecard.upperBonus = upperTotal >= 63 ? 35 : 0;
    scorecard.lowerTotal = lowerTotal;
    scorecard.total = upperTotal + scorecard.upperBonus + lowerTotal;
  }

  advanceTurn() {
    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
    this.rollsLeft = 3;
    this.dice = [0, 0, 0, 0, 0];
    this.diceHeld = [false, false, false, false, false];
  }

  evaluateGameOver() {
    const allFilled = this.players.every(player => {
      const scorecard = this.scores[player.id];
      return CATEGORY_KEYS.every(category => scorecard[category] !== null);
    });

    if (allFilled) {
      this.gameOver = true;
      this.determineWinners();
    }
  }

  determineWinners() {
    let highest = -Infinity;
    const winners = [];

    this.players.forEach(player => {
      const total = this.scores[player.id].total || 0;
      if (total > highest) {
        highest = total;
      }
    });

    this.players.forEach(player => {
      const total = this.scores[player.id].total || 0;
      if (total === highest) {
        winners.push(player.id);
      }
    });

    this.winnerIds = winners;
  }

  getWinnerInfo() {
    if (!this.gameOver) {
      return null;
    }

    return {
      winnerIds: [...this.winnerIds],
      isTie: this.winnerIds.length > 1,
      scorecards: this.scores
    };
  }

  getState() {
    return {
      roomId: this.roomId,
      currentPlayerId: this.getCurrentPlayer().id,
      dice: [...this.dice],
      diceHeld: [...this.diceHeld],
      rollsLeft: this.rollsLeft,
      scores: this.scores,
      gameOver: this.gameOver,
      winners: this.getWinnerInfo()
    };
  }
}

module.exports = {
  CATEGORY_KEYS,
  YatzyGame
};
