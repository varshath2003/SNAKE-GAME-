import { Component, ElementRef, OnInit, ViewChild, HostListener } from '@angular/core';

@Component({
  selector: 'app-game',
  templateUrl: './game.component.html',
  styleUrls: ['./game.component.css']
})
export class GameComponent implements OnInit {

  @ViewChild('gameCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  ctx!: CanvasRenderingContext2D;

  gridSize = 20;
  canvasSize = 600;
  snakeSpeed = 100;

  snake = [
    { x: 60, y: 60 },
    { x: 40, y: 60 },
    { x: 20, y: 60 }
  ];
  direction = 'RIGHT';
  food = this.generateFood();
  score = 0;
  gameInterval: any;

  startX = 0;
  startY = 0;

  ngOnInit(): void {
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.startGame();
  }

  @HostListener('window:keydown', ['$event'])
  changeDirection(event: KeyboardEvent) {
    switch(event.key) {
      case 'ArrowUp':
      case 'w': case 'W':
        if (this.direction !== 'DOWN') this.direction = 'UP';
        break;
      case 'ArrowDown':
      case 's': case 'S':
        if (this.direction !== 'UP') this.direction = 'DOWN';
        break;
      case 'ArrowLeft':
      case 'a': case 'A':
        if (this.direction !== 'RIGHT') this.direction = 'LEFT';
        break;
      case 'ArrowRight':
      case 'd': case 'D':
        if (this.direction !== 'LEFT') this.direction = 'RIGHT';
        break;
    }
  }

  changeDirectionByButton(dir: string) {
    if (dir === 'UP' && this.direction !== 'DOWN') this.direction = 'UP';
    if (dir === 'DOWN' && this.direction !== 'UP') this.direction = 'DOWN';
    if (dir === 'LEFT' && this.direction !== 'RIGHT') this.direction = 'LEFT';
    if (dir === 'RIGHT' && this.direction !== 'LEFT') this.direction = 'RIGHT';
  }

  @HostListener('touchstart', ['$event'])
  onTouchStart(event: TouchEvent) {
    this.startX = event.touches[0].clientX;
    this.startY = event.touches[0].clientY;
  }

  @HostListener('touchend', ['$event'])
  onTouchEnd(event: TouchEvent) {
    const endX = event.changedTouches[0].clientX;
    const endY = event.changedTouches[0].clientY;
    const dx = endX - this.startX;
    const dy = endY - this.startY;

    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0 && this.direction !== 'LEFT') this.direction = 'RIGHT';
      else if (dx < 0 && this.direction !== 'RIGHT') this.direction = 'LEFT';
    } else {
      if (dy > 0 && this.direction !== 'UP') this.direction = 'DOWN';
      else if (dy < 0 && this.direction !== 'DOWN') this.direction = 'UP';
    }
  }

  startGame() {
    this.gameInterval = setInterval(() => {
      this.clearCanvas();
      this.drawFood();
      this.moveSnake();
      this.checkCollisions();
      this.drawSnake();
    }, this.snakeSpeed);
  }

  moveSnake() {
    const head = { ...this.snake[0] };
    switch(this.direction) {
      case 'UP': head.y -= this.gridSize; break;
      case 'DOWN': head.y += this.gridSize; break;
      case 'LEFT': head.x -= this.gridSize; break;
      case 'RIGHT': head.x += this.gridSize; break;
    }

    this.snake.unshift(head);

    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 10;
      this.food = this.generateFood();
    } else {
      this.snake.pop();
    }
  }

  generateFood() {
    const x = Math.floor(Math.random() * (this.canvasSize / this.gridSize)) * this.gridSize;
    const y = Math.floor(Math.random() * (this.canvasSize / this.gridSize)) * this.gridSize;
    return { x, y };
  }

  drawSnake() {
    for (let i = 0; i < this.snake.length; i++) {
      this.ctx.fillStyle = i === 0 ? 'green' : 'lightgreen';
      this.ctx.fillRect(this.snake[i].x, this.snake[i].y, this.gridSize, this.gridSize);
    }
  }

  drawFood() {
    this.ctx.fillStyle = 'red';
    this.ctx.fillRect(this.food.x, this.food.y, this.gridSize, this.gridSize);
  }

  clearCanvas() {
    this.ctx.clearRect(0, 0, this.canvasSize, this.canvasSize);
  }

  checkCollisions() {
    const head = this.snake[0];
    if (head.x < 0 || head.x >= this.canvasSize || head.y < 0 || head.y >= this.canvasSize) {
      this.endGame();
    }

    for (let i = 1; i < this.snake.length; i++) {
      if (this.snake[i].x === head.x && this.snake[i].y === head.y) {
        this.endGame();
      }
    }
  }

  endGame() {
    clearInterval(this.gameInterval);
    alert('Game Over! Your score: ' + this.score);
    window.location.reload();
  }
}
