'use strict';
const createStudio = require('./engine.js');
const bank = {
  ...require('../assets/scenes.v23.json'),
  CODEX: require('../assets/techniques.v23.json')
};
module.exports = {createStudio, bank, ...createStudio(bank)};
