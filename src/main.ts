import './style.css';
import { initFibonacciField } from './scene/fibonacciField';
import { initInteractions } from './ui/interactions';

const canvas = document.getElementById('bg-canvas');
if (canvas instanceof HTMLCanvasElement) {
  initFibonacciField(canvas);
}

initInteractions();
