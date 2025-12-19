var FACING_TO_UP = 1, FACING_TO_DOWN = 2, FACING_TO_LEFT = 3, FACING_TO_RIGHT = 4;

var Player = function(env, x, y) {
    this.x = x;
    this.y = y;
    this.env = env;
    this.speed = env.height;
    this.direction = FACING_TO_DOWN;
    this.score = 0;
    this.arrow = 10;

    this.stepCounter = 0; // عداد الخطوات لتفعيل القدرات
    this.safeMode = false;

    // Power-ups
    this.powerActive = null;  // نوع القدرة الحالي
    this.powerDuration = 0;   // مدة القدرة بالخطوات أو بالثواني

    this.markAsVisible = function() {
        this.env.visible[this.getPosI()][this.getPosJ()] = 1;
    };

    this.kill = function(keys) {
        if (!keys.space || this.arrow == 0) return null;
        this.arrow--;
        keys.space = false;

        let pos = null;
        if(this.direction == FACING_TO_UP) pos = {i:this.getPosI(), j:this.getPosJ()-1};
        if(this.direction == FACING_TO_DOWN) pos = {i:this.getPosI(), j:this.getPosJ()+1};
        if(this.direction == FACING_TO_LEFT) pos = {i:this.getPosI()-1, j:this.getPosJ()};
        if(this.direction == FACING_TO_RIGHT) pos = {i:this.getPosI()+1, j:this.getPosJ()};

        let deadWumpus = this.env.get(this.env.wumpus, pos.i, pos.j);
        if (deadWumpus) resources.play("arrow"); else resources.play("error");
        return deadWumpus;
    };

    this.capture = function(keys) {
        if (!keys.enter) return null;
        keys.enter = false;
        return this.env.get(this.env.golds, this.getPosI(), this.getPosJ());
    };

    this.update = function(keys) {
        let prevX = this.x, prevY = this.y;
        let moveCount = (this.powerActive === "doubleMove") ? 2 : 1; // تحرك مرتين إذا الفعالية

        for(let m=0; m<moveCount; m++) {
            if (keys.up) { if(this.direction==FACING_TO_UP && this.y>0){ this.y-=this.speed; resources.play("move"); } else this.direction=FACING_TO_UP; }
            else if(keys.down){ if(this.direction==FACING_TO_DOWN && this.y+this.speed<this.env.j*this.env.height){ this.y+=this.speed; resources.play("move"); } else this.direction=FACING_TO_DOWN; }
            else if(keys.left){ if(this.direction==FACING_TO_LEFT && this.x>0){ this.x-=this.speed; resources.play("move"); } else this.direction=FACING_TO_LEFT; }
            else if(keys.right){ if(this.direction==FACING_TO_RIGHT && this.x+this.speed<this.env.i*this.env.width){ this.x+=this.speed; resources.play("move"); } else this.direction=FACING_TO_RIGHT; }
        }

        this.markAsVisible();
        keys.up = keys.down = keys.left = keys.right = false;

        if(prevX != this.x || prevY != this.y) {
            this.stepCounter++;
            // تفعيل قدرة بعد كل 3 خطوات
            if(this.stepCounter % 3 === 0) {
                this.activateRandomPower();
            }

            // تقليل مدة القدرة
            if(this.powerActive && this.powerDuration>0){
                this.powerDuration--;
                if(this.powerDuration<=0){
                    this.powerActive=null;
                }
            }
        }

        return prevX != this.x || prevY != this.y;
    };

    this.activateRandomPower = function() {
        // أنواع القدرات
        const powers = ["seeAll", "doubleMove", "immunity"];
        let randomPower = powers[Math.floor(Math.random()*powers.length)];
        this.powerActive = randomPower;

        if(randomPower === "seeAll") {
            // رؤية كل المخاطر لمدة 5 ثواني
            this.powerDuration = 5; // يتم تحويلها لخطوات أو مؤقت بالـ animate
            console.log("تم تفعيل: رؤية المخاطر لمدة 5 ثواني!");
        } else if(randomPower === "doubleMove") {
            this.powerDuration = 3; // 3 خطوات
            console.log("تم تفعيل: تحرك مرتين في خطوة واحدة!");
        } else if(randomPower === "immunity") {
            this.powerDuration = 1; // خطوة واحدة
            console.log("تم تفعيل: مناعة ضد فخ أو الوحش!");
        }
    };

    this.getPosI = function(){ return Math.floor(this.x / this.env.width); };
    this.getPosJ = function(){ return Math.floor(this.y / this.env.height); };

    this.draw = function(ctx){
        let imgKey = this.direction==FACING_TO_DOWN?'facing_to_down':
                     this.direction==FACING_TO_UP?'facing_to_up':
                     this.direction==FACING_TO_LEFT?'facing_to_left':'facing_to_right';
        ctx.drawImage(resources.images[imgKey], this.x, this.y, this.env.width, this.env.height);

        // إذا القدرة seeAll مفعلة، نرسم مؤشر حول المخاطر
        if(this.powerActive==="seeAll"){
            ctx.strokeStyle = 'red';
            ctx.lineWidth = 2;
            for(let w of this.env.wumpus){
                ctx.strokeRect(w[0]*this.env.width, w[1]*this.env.height, this.env.width, this.env.height);
            }
            for(let h of this.env.holes){
                ctx.strokeRect(h[0]*this.env.width, h[1]*this.env.height, this.env.width, this.env.height);
            }
        }
    };
};
