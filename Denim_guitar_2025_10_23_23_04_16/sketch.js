let bacteria = [];
let food = [];
let connections = [];
let lastFoodTime = 0;

function setup() {
  createCanvas(200, 200); // küçük alan
  noStroke();

  // Kaydet butonu
  let saveButton = createButton('Soyağacını Kaydet');
  saveButton.position(10, height + 10);
  saveButton.mousePressed(saveTree);

  // Başlangıç bakterileri
  for (let i = 0; i < 20; i++) {
    bacteria.push(new Bacterium(random(width), random(height), random(100,255), random(100,255), random(100,255), null));
  }
}

function draw() {
  background(20, 20, 25);

  // Soy ağacını çiz
  stroke(100, 100, 255, 100);
  for (let conn of connections) {
    line(conn.parent.pos.x, conn.parent.pos.y, conn.child.pos.x, conn.child.pos.y);
  }
  noStroke();

  // Bakteriler
  for (let i = bacteria.length - 1; i >= 0; i--) {
    let b = bacteria[i];
    b.move();
    b.eat();
    b.display();
    b.reproduce();
    b.age();
    if (b.energy <= 0) {
      bacteria.splice(i, 1);
    }
  }

  // Yemleri çiz
  for (let f of food) {
    fill(0, 255, 100);
    ellipse(f.x, f.y, 8);
  }

  // Otomatik yem (günde 6 yem temposu gibi)
  if (millis() - lastFoodTime > 30000) { // 30 saniyede 3 yem
    for (let i = 0; i < 3; i++) {
      food.push(createVector(random(width), random(height)));
    }
    lastFoodTime = millis();
  }
}

function mousePressed() {
  food.push(createVector(mouseX, mouseY));
}

// ---- Bakteri sınıfı ----
class Bacterium {
  constructor(x, y, r, g, b, parent) {
    this.pos = createVector(x, y);
    this.energy = 500;              // Başlangıç enerjisi yüksek
    this.color = color(r, g, b);
    this.genes = {r:r, g:g, b:b};
    this.parent = parent;
    this.reproductionCooldown = 0;  // Bölünme bekleme süresi
  }

  move() {
    // Çok yavaş hareket, enerjisi yavaş azalıyor
    this.pos.x += random(-0.5, 0.5);
    this.pos.y += random(-0.5, 0.5);
    this.pos.x = constrain(this.pos.x, 0, width);
    this.pos.y = constrain(this.pos.y, 0, height);
    this.energy -= 0.002; // Çok yavaş enerji kaybı
    this.reproductionCooldown++;
  }

  display() {
    fill(this.color);
    ellipse(this.pos.x, this.pos.y, 12);
  }

  eat() {
    for (let i = food.length-1; i>=0; i--) {
      let d = dist(this.pos.x, this.pos.y, food[i].x, food[i].y);
      if (d < 12) {
        this.energy += 50; // Enerji kazanıyor
        food.splice(i,1);
      }
    }
  }

  reproduce() {
    if (this.energy > 800 && this.reproductionCooldown > 1000) {  
      // Uzun yaşam için az ve yavaş bölünme
      let newR = constrain(this.genes.r + random(-10,10),0,255);
      let newG = constrain(this.genes.g + random(-10,10),0,255);
      let newB = constrain(this.genes.b + random(-10,10),0,255);
      let child = new Bacterium(
        this.pos.x + random(-20,20),
        this.pos.y + random(-20,20),
        newR, newG, newB,
        this
      );
      bacteria.push(child);
      connections.push({parent:this, child:child});
      this.energy = 400; // Bölünmeden sonra enerji düşüyor
      this.reproductionCooldown = 0;
    }
  }

  age() {
    // Enerji kaybı zaten move() içinde çok yavaş
    // Bu sayede bakteriler “günlük insan ömrü gibi” uzun yaşıyor
  }
}

// ---- Soyağacını kaydet ----
function saveTree() {
  background(255);

  // Soy ağacını çiz
  stroke(100, 100, 255, 150);
  for (let conn of connections) {
    line(conn.parent.pos.x, conn.parent.pos.y, conn.child.pos.x, conn.child.pos.y);
  }
  noStroke();

  // Bakterileri çiz
  for (let b of bacteria) {
    fill(b.color);
    ellipse(b.pos.x, b.pos.y, 12);
  }

  saveCanvas('digital_bacteria_tree', 'png');
}
