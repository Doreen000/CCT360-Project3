//variables
const game = document.getElementById('game');
const player = document.getElementById('player');

let width = window.innerWidth;
let height = window.innerHeight;
let state = 'select';
let character = 'Amy';

let score, stage, position, time, nextItem, cooldown;
let obstacles = [];
let bullets =[];
let leftDown = false;
let rightDown = false;
let spaceDown = false;

const winScore = 1200;
const semesters = ['Semester 1, Pencil', 'Semester 2, Pad', 'Semester 3, Laptop'];
const backgrounds = ['white', 'bisque', 'lightblue']

//weapons
const weapons = [
  {image:'pencil', width:7, height:56, box:67, dx:-4, dy:-2},
  {image:'Pad', width:32, height:48, box:53, dx:2, dy:-1},
  {image: 'laptop', width:59, height:44, box:69, dx:1, dy:-2}
];

//obstacle types
const types = [
  {name:'Pop Quiz', image:'Quiz', width:64, height:96, box:103, dx:4, dy:2, hp:1, points:10, seen:false, info:'You will never know if you have it today.'},
  {name:'Assignment', image:'assignment', width:64, height:96, box:103, dx:4, dy:2, hp:2, points:20, seen:false, info:'Due at 11:59 PM. You just started yesterday.'},
  {name:'Lazy Teammate', image:'Teammate', width:82, height:72, box:200, dx:-1, dy:-18, hp:2, points:25, seen:false, info:'“I’ll do my part tomorrow.” And then disappear for six days.'},
  {name:'Presentation', image:'Slides', width:105, height:70, box:113, dx:1, dy:-2, hp:3, points:35, seen:false, info:'You always feel nervous even nobody is listening.'},
  {name:'Midterm Test', image:'term_test', width:64, height:96, box:103, dx:4, dy:2, hp:3, points:40, seen:false, info:'Always has the chapter that you skipped, and worth 40% in your final grade.'},
  {name:'Final Exam', image:'final', width:88, height:132, box:142, dx:6, dy:2, hp:5, points:80, seen:false, info:'The last three hours to decide if you wanna drop the course.'},
];
const available = [3, 5, 6];

//find picture
function imagePath(name) {
  return name + '.png';
}

//switch screen state
function showScreen(id) {
  document.body.className = state;
  const screens = document.getElementsByClassName('scr');
  for (let i = 0; i < screens.length; i++) {
    if (screens[i].id === id) {
      screens[i].className = 'scr on';
    } else {
      screens[i].className = 'scr';
    }
  }
  document.activeElement.blur();
}

//generate obstacles
function createImage(info) {
  const element = document.createElement('img');
  element.src = imagePath(info.image);
  element.className = 'item';
  element.style.width = info.box + 'px';
  element.style.height = info.box + 'px';
  element.style.marginLeft = -info.dx + 'px';
  element.style.marginTop = -info.dy + 'px';
  game.appendChild(element);
  return element;
}

//break obstacles
function removeItem(list, index) {
  game.removeChild(list[index].element);
  if (list[index].bar) {
    game.removeChild(list[index].bar);
  }
  list.splice(index, 1);
}

function clearList(list) {
  for (let i = list.length - 1; i >= 0; i--) {
    removeItem(list, i);
  }
}

//scenes
function resetGame() {
  score = 0;
  stage = 0;
  position = 0;
  time = 0;
  nextItem = 30;
  cooldown = 0;
  clearList(obstacles);
  clearList(bullets);
  for (let i = 0; i < types.length; i++) {
    types[i].seen = false;
  }
  game.style.backgroundColor = backgrounds[0];
}

function startGame() {
  resetGame();
  player.src = imagePath(character);
  state = 'play';
  showScreen(null);
}

function chooseCharacter(name) {
  character = name;
  startGame();
}

//obstacles intro
function showCard(type) {
  state = 'card';
  document.getElementById('cT').innerHTML = type.name;
  document.getElementById('cI').innerHTML = type.info;
  document.getElementById('cM').innerHTML = 'Worth ' + type.points + ' points';
  showScreen('card');
}

//fail
function gameOver() {
  state = 'over';
  document.getElementById('oS').innerHTML = 'Score: ' + score + ' of ' + winScore;
  showScreen('over');
}

//win
function victory() {
  state = 'win';
  clearList(obstacles);
  clearList(bullets);
  document.getElementById('wi').src = imagePath(character + '_gown');
  document.getElementById('wS').innerHTML = 'You finished all the quiz, assignment, presentation, midterm and exam. Now you can leave the hell. Final score: ' + score;
  showScreen('win');
}

//game function
function createNextItem() {
  const type = types[Math.floor(Math.random() * available[stage])];
  const bar = document.createElement('div');
  bar.className = 'bar';
  game.appendChild(bar);
  obstacles.push({
    type: type,
    element: createImage(type),
    bar: bar,
    x: type.width / 2 + Math.random() * (width - type.width),
    y: -type.height,
    hp: type.hp,
    speed: (1.2 + score * 0.0008) * (0.8 + Math.random() * 0.5)
  });
}

function fireBullet() {
  const weapon = weapons[stage];
  bullets.push({
    element: createImage(weapon),
    x: width / 2 + 40,
    y: height - 100
  });
  cooldown = 15 - stage * 2;
}

function moveBullets() {
  for (let i = bullets.length - 1; i >= 0; i--) {
    const bullet = bullets[i];
    bullet.y = bullet.y - 12;
    bullet.element.style.left = bullet.x + 'px';
    bullet.element.style.top = bullet.y + 'px';
    if (bullet.y < 0) {
      removeItem(bullets, i);
    }
  }
}

function moveObstacles(direction) {
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obstacle = obstacles[i];
    const type = obstacle.type;

    obstacle.y = obstacle.y + obstacle.speed;
    obstacle.x = obstacle.x - direction * 6;
    obstacle.element.style.left = obstacle.x + 'px';
    obstacle.element.style.top = obstacle.y + 'px';
    obstacle.bar.style.left = (obstacle.x - type.width / 2) + 'px';
    obstacle.bar.style.top = (obstacle.y + type.height / 2 + 6) + 'px';

    for (let j = bullets.length - 1; j >= 0; j--) {
      const bullet = bullets[j];
      if (obstacle.hp > 0 && Math.abs(bullet.x - obstacle.x) < type.width / 2 && Math.abs(bullet.y - obstacle.y) < type.height / 2) {
        removeItem(bullets, j);
        obstacle.hp = obstacle.hp - 1;
        obstacle.bar.style.display = 'block';
        obstacle.bar.style.width = (type.width * obstacle.hp / type.hp) + 'px';
        if (type.seen === false) {
          type.seen = true;
          showCard(type);
        }
      }
    }

    if (obstacle.hp <= 0) {
      score = score + type.points;
      removeItem(obstacles, i);
    } else if (Math.abs(obstacle.x - width / 2) < type.width / 2 + 25 && obstacle.y + type.height / 2 > height - 115) {
      gameOver();
    } else if (obstacle.y > height + 100) {
      removeItem(obstacles, i);
    }
  }
}

function update() {
  if (state !== 'play') {
    return;
  }

//move the world
  let direction = 0;
  if (rightDown) {
    direction = direction + 1;
  }
  if (leftDown) {
    direction = direction - 1;
  }
  position = position + direction * 6;
  game.style.backgroundPosition = '0px 0px, ' + (-position) + 'px 0px ';

  nextItem = nextItem - 1;
  if (nextItem <= 0) {
    createNextItem();
    nextItem = Math.max(22, 75 - score / 15);
  }

  cooldown = cooldown - 1;
  if (spaceDown && cooldown <= 0) {
    fireBullet();
  }

  moveBullets();
  moveObstacles(direction);

  //switch weapon and background
  if (score >= 700) {
    stage = 2;
  } else if (score >= 300) {
    stage = 1;
  }
  game.style.backgroundColor = backgrounds[stage];

  // score box
  document.getElementById('sc').innerHTML = score;
  document.getElementById('sem').innerHTML = semesters[stage];
  document.getElementById('fill').style.width = Math.min(100, score / winScore * 100) + '%';

  if (score >= winScore && state === 'play') {
    victory();
  }
}

//moved by left and right button
function setKey(code, isDown) {
  if (code === 'ArrowLeft') {
    leftDown = isDown;
  } else if (code === 'ArrowRight') {
    rightDown = isDown;
  } else if (code === 'Space') {
    spaceDown = isDown;
  }
}
window.addEventListener('keydown', function (event) {
  setKey(event.code, true);
});
window.addEventListener('keyup', function (event) {
  setKey(event.code, false);
});

document.getElementById('pickAmy').addEventListener('click', function () { chooseCharacter('Amy'); });
document.getElementById('pickAndy').addEventListener('click', function () { chooseCharacter('Andy'); });
document.getElementById('cB').addEventListener('click', function () {
  state = 'play';
  showScreen(null);
});
document.getElementById('oR').addEventListener('click', startGame);
document.getElementById('wR').addEventListener('click', startGame);
document.getElementById('oC').addEventListener('click', function () {
  resetGame();
  state = 'select';
  showScreen('select');
});

window.onresize = function () {
  width = window.innerWidth;
  height = window.innerHeight;
};

//start
resetGame();
showScreen('select');
setInterval(update, 20);