import Phaser from 'phaser';
import { config } from './config';

window.addEventListener('load', () => {
  new Phaser.Game(config);
});
