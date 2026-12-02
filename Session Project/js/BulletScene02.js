// class Bullet extends Phaser.Physics.Arcade.Image {
//     fire(x, y, vx, vy) {
//         this.enableBody(true, x, y, true, true);
//         this.setVelocity(vx, vy);
//     }

//     onCreate() {
//         this.disableBody(true, true);
//         this.body.collideWorldBounds = true;
//         this.body.onWorldBounds = true;
//     }

//     onWorldBounds() {
//         this.disableBody(true, true);
//     }
// }

// class Bullets extends Phaser.Physics.Arcade.Group {
//     constructor(world, scene, config) {
//         super(
//             world,
//             scene,
//             { ...config, classType: Bullet, createCallback: Bullets.prototype.onCreate }
//         );
//     }

//     fire(x, y, vx, vy) {
//         const bullet = this.getFirstDead(false);

//         if (bullet) {
//             bullet.fire(x, y, vx, vy);
//         }
//     }

//     onCreate(bullet) {
//         bullet.onCreate();
//     }

//     poolInfo() {
//         return `${this.name} total=${this.getLength()} active=${this.countActive(true)} inactive=${this.countActive(false)}`;
//     }
// }

class BulletScene02 extends Phaser.Scene {
    constructor() {
        super({
            key: `BulletScene02`
        });
        this.state = "dialogue";
        this.dialogueText = [];
        this.curves = [];
        this.followers = [];
        this.drawState = true;
        this.attackTiming = 750;
        this.followerAttackTiming = 1550;
        this.attackVelocityModifier = 1;
        this.followerAttackVelocityModifier = 1;
        this.extraAttackModifier = 4;
        this.curveFollowerCounter = 0;
        this.Timer = 30;
    }
    bullets;
    enemy;
    enemyBullets;
    enemyFiring;
    enemyMoving;
    plasma;
    avatar;
    stars;
    text;

    points;

    create() {
        // Resets important variables to their default states when the scene is created
        this.state = "dialogue";
        this.Timer = 30;

        // Creates the Background
        this.background = this.add.image(400, 375, 'BG_05');
        this.background.scale = 2
        this.lensFlare = this.add.image(600, 290, 'LensFlare');
        this.lensFlare.scale = 1
        this.lensFlare.setBlendMode(Phaser.BlendModes.SCREEN);

        loadJSON("https://api.weather.gc.ca/collections/climate-hourly/items?f=json&lang=en-CA&limit=10&properties=DEW_POINT_TEMP,LOCAL_DATE,PRECIP_AMOUNT,RELATIVE_HUMIDITY,STATION_PRESSURE,TEMP,UTC_DAY,UTC_MONTH,UTC_YEAR,WIND_DIRECTION,WIND_SPEED&skipGeometry=false&sortby=-LOCAL_DATE&offset=0&PROVINCE_CODE=QC", this.gotData);

        // Creates the the player avatar and his collisions
        this.avatar = this.physics.add.sprite(400, 600, `playerCharacterIdle`);
        this.avatar.scale = 1;
        this.avatar.speed = 500;
        this.avatar.setMaxVelocity(140, 140);
        this.avatar.lifePoints = 5;

        // Create the basic controls
        this.cursors = this.input.keyboard.createCursorKeys();

        // Initiates the character's animations
        this.avatar.play('idle animation');
        this.walk = false;

        // Creates the Bullets that will be fired
        this.bullets = this.add.existing(
            new Bullets(this.physics.world, this, { name: 'bullets' })
        );
        this.bullets.createMultiple({
            key: 'marisaProjectile',
            quantity: 5
        });

        this.enemyBullets = this.add.existing(
            new Bullets(this.physics.world, this, { name: 'enemyBullets' })
        );
        this.enemyBullets.createMultiple({
            key: 'BlueBulletBig_Alt',
            quantity: 10
        });

        this.enemyBigBullets = this.add.existing(
            new Bullets(this.physics.world, this, { name: 'enemyBigBullets' })
        );
        this.enemyBigBullets.createMultiple({
            key: 'enemyBigBullet',
            quantity: 5
        });

        // Sets up the player's camera
        this.cameras.main.setSize(800, 800);
        // this.cameras.main.startFollow(this.avatar, 1, 1);
        // this.cameras.main.setZoom(3);
        this.cameras.main.setBounds(0, 0, 800, 800);


        // Creates the pixelated transition & visual effect when exiting the title screen and entering the game
        const fxCamera = this.cameras.main.postFX.addPixelate(10);
        this.add.tween({
            targets: fxCamera,
            duration: 700,
            amount: -1,
        });

        // Sets the bounds of the world
        this.physics.world.setBounds(0, 0, 800, 800);
        this.avatar.setCollideWorldBounds(true);


        // creates the enemey and makes him move and fire
        // Here you can draw the lines that the enemy's projectiles will follow
        this.enemy = this.physics.add.sprite(400, 375, 'Windlord', 1);
        this.enemy.setBodySize(160, 64);
        // Hit points
        this.enemy.state = 5;

        this.enemyMoving = this.tweens.add({
            targets: this.enemy.body.velocity,
            props: {
                x: { from: 150, to: -150, duration: 4000 },
                y: { from: 50, to: -50, duration: 2000 }
            },
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });

        // Makes the enemy fire bigger bullets
        // this.enemyBigFiring = this.time.addEvent({
        //     delay: 550,
        //     loop: true,
        //     callback: () => {
        //         this.enemyBigBullets.fire(this.enemy.x, this.enemy.y + 32, 0, 150);
        //     }
        // });

        this.time.addEvent({
            delay: 1000,
            loop: true,
            callback: () => {
                if (this.state === "gameplay") {
                    if (this.Timer > 0) {
                        this.Timer--;
                    }
                    else {
                        this.scene.start('Play');
                    }
                }
            }
        });

        // Creates the text that will display the timer
        this.TimerText = this.add.text(30, 130, '', {
            font: '18px monospace',
            fill: 'aqua',
            backgroundColor: 'grey'
        });


        // Creates the hit effects
        this.plasma = this.add.particles(0, 0, 'ExplosionFlash', {
            alpha: { start: 1, end: 0, ease: 'Cubic.easeIn' },
            blendMode: Phaser.BlendModes.SCREEN,
            frequency: -1,
            lifespan: 500,
            radial: false,
            scale: { start: 1, end: 5, ease: 'Cubic.easeOut' }
        });

        this.text = this.add.text(0, 480, '', {
            font: '16px monospace',
            fill: 'aqua'
        });

        // Handles the collisions between the player, the enemy and the projectiles
        this.physics.add.overlap(this.enemy, this.bullets, (enemy, bullet) => {
            const { x, y } = bullet.body.center;

            enemy.state -= 1;
            bullet.disableBody(true, true);
            // this.plasma.setSpeedY(0.2 * bullet.body.velocity.y).emitParticleAt(x, y);
            this.plasma.emitParticleAt(x, y);

            if (enemy.state <= 0) {
                enemy.setFrame(3);
                enemy.body.checkCollision.none = true;
                this.enemyFiring.remove();
                this.enemyMoving.stop();
            }
        });

        this.physics.add.overlap(this.avatar, this.enemyBullets, (avatar, bullet) => {
            const { x, y } = bullet.body.center;

            bullet.disableBody(true, true);
            // this.plasma.setSpeedY(0.2 * bullet.body.velocity.y).emitParticleAt(x, y);
            this.plasma.emitParticleAt(x, y);
            this.avatar.lifePoints--;

            // if (avatar.lifePoints <= 0) {

            // };
        });

        this.physics.add.overlap(this.avatar, this.enemyBigBullets, (avatar, bullet) => {
            const { x, y } = bullet.body.center;

            bullet.disableBody(true, true);
            // this.plasma.setSpeedY(0.2 * bullet.body.velocity.y).emitParticleAt(x, y);
            this.plasma.emitParticleAt(x, y);
            this.avatar.lifePoints--;

            // if (avatar.lifePoints <= 0) {

            // };
        });

        // Creates the dialogue lines that will be displayed at the beginning of the game
        this.dialogueText = [
            "Enemy: I have no shortage of restless challengers who wish to tame me.",
            "Enemy: My single grace. As voices are carried by the wind. Thus have the right to shape the wind.",
            "Enemy: Draw the wind's currents. And from these winds I will shape the bullets that will strike you down.",
            "Enemy: How fast will my wind strike you? Tell me in milliseconds.",
            "Enemy: How fast will the winds drawn by you strike you? Tell me in milliseconds.",
            "Enemy: My graces extend only so far. Then... Fall."
        ];

        // Displays the dialogue lines at the beginning of the game
        this.dialogueIndex = 0;
        this.dialogueBox = this.add.text(400, 700, this.dialogueText[this.dialogueIndex], {
            font: '13px Arial',
            fill: 'white',
            backgroundColor: 'grey',
            padding: { x: 10, y: 5 },
            align: 'center'
        }).setOrigin(0.5);

        this.input.on('pointerdown', () => {
            if (this.state === "dialogue") {
                this.dialogueIndex++;
                if (this.dialogueIndex < this.dialogueText.length) {
                    this.dialogueBox.setText(this.dialogueText[this.dialogueIndex]);
                } else {
                    this.dialogueBox.destroy();
                    this.state = "gameplay";
                    // this.bullets.fire(this.avatar.x, this.avatar.y, 0, -300);
                }
                if (this.dialogueIndex === 2) {
                    this.state = "drawWindCurrents";
                }
                if (this.dialogueIndex === 3) {
                    this.state = "enterAttackSpeedParameter";
                }

                if (this.dialogueIndex === 4) {
                    this.state = "enterFollowerAttackSpeedParameter";
                }
            }
        });

        // Enables the player to type out text and set various parameters for the game, such as the speed at which the enemy fires bullets and more
        this.textEntry = this.add.text(360, 440, '', { font: '32px Courier', fill: '#00ff37' });


        this.input.keyboard.on('keydown', event => {
            if (this.state === "drawWindCurrents" || this.state === "enterAttackSpeedParameter" || this.state === "enterFollowerAttackSpeedParameter") {
                if (event.keyCode === 8 && this.textEntry.text.length > 0 && this.state != "gameplay") {
                    this.textEntry.text = this.textEntry.text.substr(0, this.textEntry.text.length - 1);
                }
                else if (event.keyCode === 32 || (event.keyCode >= 48 && event.keyCode <= 90) && this.state != "gameplay") {
                    this.textEntry.text += event.key;
                }
                else if (event.keyCode === 13 && this.state != "gameplay") {
                    // Handle Enter key press
                    if (this.state === "drawWindCurrents") {
                        this.state = "dialogue";
                        console.log("hey");
                    }
                    else if (this.state === "enterAttackSpeedParameter") {
                        this.attackTiming = parseInt(this.textEntry.text);
                        this.textEntry.text = '';
                        this.state = "attackSpeedParameterSet";
                    }
                    else if (this.state === "enterFollowerAttackSpeedParameter") {
                        this.followerAttackTiming = parseInt(this.textEntry.text);
                        this.textEntry.text = '';
                        this.state = "followerAttackSpeedParameterSet";
                    }
                }
            }
        });


        this.physics.world.on('worldbounds', (body) => {
            body.gameObject.onWorldBounds();
        });

        // Sets up the style for the text
        let style = {
            fontFamily: `sans-serif`,
            fontSize: `12px`,
            fill: `#ffffff`,
        };
        // this.scoreText = this.add.text(88, 78, this.drawState, style);
        // this.scoreText2 = this.add.text(88, 200, this.walk, style);


        // Creates the text that will display the player's life points
        this.HPText = this.add.text(30, 100, '', {
            font: '18px monospace',
            fill: 'aqua',
            backgroundColor: 'grey'
        });

        this.stats = this.add.text(100, 700, '', {
            font: '16px monospace',
            fill: 'aqua'
        });


        // Enables the player to draw lines
        const debug = this.add.graphics().fillStyle(0xffffff);
        const distance = 100;
        const prev = new Phaser.Math.Vector2();
        const graphics = this.add.graphics();
        graphics.lineStyle(1, 0xffffff, 1);
        let points = [];

        this.input.on('pointermove', (pointer) => {
            if (this.state === "drawWindCurrents") {
                this.input.on('pointerdown', (pointer) => {

                    points = [];

                    prev.x = pointer.x;
                    prev.y = pointer.y;

                    points.push(new Phaser.Math.Vector2(pointer.x, pointer.y));

                    debug.fillRect(pointer.x, pointer.y, 2, 2);

                });

                if (pointer.isDown) {
                    const x = pointer.x;
                    const y = pointer.y;

                    if (Phaser.Math.Distance.Between(x, y, prev.x, prev.y) > distance) {
                        prev.x = x;
                        prev.y = y;

                        points.push(new Phaser.Math.Vector2(pointer.x, pointer.y));

                        debug.fillRect(pointer.x, pointer.y, 2, 2);
                    }
                }
            }
        });

        this.input.on('pointerup', (pointer) => {
            if (this.state === "drawWindCurrents") {
                debug.clear();
                const curve = new Phaser.Curves.Spline(points);
                curve.draw(graphics, 64);
                // this.points = this.curve.points;
                this.curves.push(curve);
            }
        });

        this.path = { t: 0, vec: new Phaser.Math.Vector2() };

        // Creates one follower on the most recently drawn path when the player clicks the mouse. The follower will follow the path in a loop, and the player can draw more paths to create more followers that will follow those paths.
        this.input.on('pointerup', () => {
            if (this.state === "drawWindCurrents") {
                for (let i = 0; i < this.curves.length; i++) {
                    if (i == this.curveFollowerCounter) {
                        this.curves[this.curveFollowerCounter].getPoint(this.path.t, this.path.vec);

                        // const follower = this.physics.add.sprite(this.path.vec.x, this.path.vec.y, `playerCharacterIdle`);

                        const follower = this.add.follower(this.curves[this.curveFollowerCounter], this.path.vec.x, this.path.vec.y, 'BlueBulletMedium')
                        follower.startFollow({
                            duration: 4000,
                            yoyo: true,
                            repeat: -1,
                            ease: 'Sine.easeInOut'
                        });
                        follower.setBlendMode(Phaser.BlendModes.ADD);
                        this.followers.push(follower);
                    }
                }
                this.curveFollowerCounter++;
            }
        });

    }

    update() {
        if (this.avatar.lifePoints <= 0) {
            this.scene.start('Play');
        };

        if (this.state === "gameplay" && this.avatar.lifePoints >= 0) {
            this.handleInput();
        };

        this.createAttackEvents();
        // this.controlBullets();

        // this.stars.y += 1;
        // this.stars.y %= 512;

        // this.text.setText([this.bullets.poolInfo(), this.enemyBullets.poolInfo()]);
        // this.scoreText = this.text.setText(this.drawState);

        this.TimerText.setText("Time left: " + this.Timer);
        this.HPText.setText(this.avatar.lifePoints + " HP");

        // this.stats.setText(this.curveFollowerCounter + " bullets fired, " + this.curves.length + " paths drawn, " + this.followers.length + " bullets following paths");

    }

    handleInput() {
        // Handles player 1's movement and the size changes and attacks of both players
        this.input.keyboard.on('keydown', event => {

            if (event.keyCode === 87) {
                this.walk = true;
                this.avatar.setGravityY(-this.avatar.speed);
            }
            else if (event.keyCode === 83) {
                this.walk = true;
                this.avatar.setGravityY(this.avatar.speed);
            }

            else if (event.keyCode === 65) {
                this.walk = true;
                this.avatar.setGravityX(-this.avatar.speed);
                this.avatar.flipX = false;
            }

            else if (event.keyCode === 68) {
                this.walk = true;
                this.avatar.setGravityX(this.avatar.speed);
                this.avatar.flipX = true;
            }
        });

        // Makes player 1 stop moving when the movement keys are released
        this.input.keyboard.on('keyup', event => {

            if (event.keyCode === 87) {
                this.walk = false;
                this.avatar.setGravityY(0);
                this.avatar.setVelocityY(0);
            }
            else if (event.keyCode === 83) {
                this.walk = false;
                this.avatar.setGravityY(0);
                this.avatar.setVelocityY(0);
            }

            else if (event.keyCode === 65) {
                this.walk = false;
                this.avatar.setGravityX(0);
                this.avatar.setVelocityX(0);
            }

            else if (event.keyCode === 68) {
                this.walk = false;
                this.avatar.setGravityX(0);
                this.avatar.setVelocityX(0);
            }
        });
    }

    // Creates the bullets that will follow the paths drawn by the player. The more paths you draw, the more bullets will be fired. The bullets will follow the paths in the order they were drawn.
    createFollower() {
        this.input.on('pointerup', () => {
            for (let i = 0; i < this.curves.length; i++) {
                if (i == this.curveFollowerCounter) {
                    // this.tweens.add({
                    //     targets: this.curves[i],
                    //     t: 1,
                    //     ease: 'Sine.easeInOut',
                    //     duration: 2000,
                    //     yoyo: true,
                    //     repeat: -1
                    // });

                    this.curves[this.curveFollowerCounter].getPoint(this.path.t, this.path.vec);

                    // const follower = this.physics.add.sprite(this.path.vec.x, this.path.vec.y, `playerCharacterIdle`);

                    const follower = this.add.follower(this.curves[this.curveFollowerCounter], this.path.vec.x, this.path.vec.y, 'marisaprojectile')
                    follower.startFollow({
                        duration: 4000,
                        yoyo: true,
                        repeat: -1,
                        ease: 'Sine.easeInOut'
                    });
                    this.followers.push(follower);
                }
            }
            // this.curveFollowerCounter++;
        });
    }

    createAttackEvents() {
        // Makes the enemy fire bullets
        if (this.state === "attackSpeedParameterSet") {
            this.enemyFiring = this.time.addEvent({
                delay: this.attackTiming,
                loop: true,
                callback: () => {
                    if (this.state === "gameplay") {
                        this.enemyBullets.fire(this.enemy.x, this.enemy.y + 32, (this.avatar.x - this.enemy.x) * this.attackVelocityModifier, (this.avatar.y - this.enemy.y) * this.attackVelocityModifier);

                        const enemyBulletControl = this.enemyBullets.getChildren();
                        enemyBulletControl.forEach(enemyBulletControl => {
                            enemyBulletControl.setBlendMode(Phaser.BlendModes.ADD);
                        });
                    }
                }
            });
            this.state = "dialogue";
        }

        // Makes the followers fire bullets
        if (this.state === "followerAttackSpeedParameterSet") {
            this.time.addEvent({
                delay: this.followerAttackTiming,
                loop: true,
                callback: () => {
                    if (this.state === "gameplay") {
                        for (let i = 0; i < this.followers.length; i++) {
                            const followingBullet = this.physics.add.sprite(this.followers[i].x, this.followers[i].y, 'BlueBulletBig');
                            // followingBullet.setBounce(1);
                            // followingBullet.setCollideWorldBounds(true);
                            followingBullet.setBlendMode(Phaser.BlendModes.ADD);
                            followingBullet.setBodySize(64, 64);
                            followingBullet.setVelocity((this.avatar.x - this.followers[i].x) * this.followerAttackVelocityModifier, (this.avatar.y - this.followers[i].y) * this.followerAttackVelocityModifier);

                            this.physics.add.overlap(this.avatar, followingBullet, (avatar, followingBullet) => {
                                const { x, y } = followingBullet.body.center;

                                followingBullet.disableBody(true, true);
                                // this.plasma.setSpeedY(0.2 * bullet.body.velocity.y).emitParticleAt(x, y);
                                this.plasma.emitParticleAt(x, y);
                                this.avatar.lifePoints -= 1;
                            });
                        }
                    }
                }
            });
            this.state = "dialogue";
        }
    }

    gotData(data) {
        console.log(data);
        // Update the velocity modifier based on the received data
        this.attackVelocityModifier = data.features[0].properties.WIND_SPEED || 1;
        this.followerAttackVelocityModifier = data.features[0].properties.WIND_DIRECTION || 1;
    }

    drawBulletPathControl() {
        if (this.curves.length <= 5) {
            const rect = new Phaser.Geom.Rectangle(250, 200, 300, 200);
            graphics.fillRectShape(rect);
        }
    }

    drawBulletPath() {
        const rect = new Phaser.Geom.Rectangle(0, 0, 8, 6);

        const graphics = this.add.graphics({ lineStyle: { color: 0x0000aa } });
        if (this.drawState == true) {
            // this.input.on('pointermove', pointer => {
            //     redraw(1.05 + pointer.x / 800, 1.05 + pointer.y / 600);
            // });

            this.input.on('pointerdown', pointer => {
                redraw(1.05 + pointer.x / 800, 1.05 + pointer.y / 600);
                this.drawState = false;
            });
        }

        if (this.drawState == false) {
            this.input.on('pointerdown', pointer => {
                redraw(1.05 + pointer.x / 800, 1.05 + pointer.y / 600);
            });
        }
        function redraw(scaleX, scaleY) {
            graphics.clear();

            rect.setTo(0, 0, 8, 6);

            while (rect.width < 800 || rect.height < 600) {
                Phaser.Geom.Rectangle.CenterOn(rect, 400, 300);

                graphics.strokeRectShape(rect);

                Phaser.Geom.Rectangle.Scale(rect, scaleX, scaleY);
            }
        }
    }

    // Controls the movement of bullets fired by both the player and the enemy
    controlBullets() {

        // Creates an array containing the bullets fired by the player and controls their behavior
        const bulletControl = this.bullets.getChildren();
        bulletControl.forEach(bulletControl => {
            if (bulletControl.active) {
                if (bulletControl.x >= 400) {
                    bulletControl.setVelocityX(20);
                }
                else {
                    bulletControl.setVelocityX(-20);
                }

                // const particles = this.emitter.overlap(bulletControl.body);
                // if (particles.length > 0) {
                //     particles.forEach(particle => {

                //         this.explode.emitParticleAt(particle.x, particle.y);

                //         particle.kill();
                //     });
                //     bulletControl.kill();
                // }
            }
        });

        // Creates an array containing the bullets fired by the enemy and controls their behavior
        const enemyBulletControl = this.enemyBullets.getChildren();
        enemyBulletControl.forEach(enemyBulletControl => {
            if (enemyBulletControl.active) {
                if (enemyBulletControl.x >= 400) {
                    enemyBulletControl.setVelocityX(20);
                }
                else {
                    enemyBulletControl.setVelocityX(-20);
                }

                if (enemyBulletControl.y <= 400) {
                    enemyBulletControl.setVelocityY(300);
                }
                else {
                    enemyBulletControl.setVelocityY(150);
                }
            }
        });

        // Creates an array containing the bigger bullets fired by the enemy and controls their behavior
        const enemyBigBulletControl = this.enemyBigBullets.getChildren();
        enemyBigBulletControl.forEach(enemyBigBulletControl => {
            if (enemyBigBulletControl.active) {
                let dynamicVelocityX = 0;
                if (enemyBigBulletControl.x >= 400) {
                    dynamicVelocityX -= 2;
                    enemyBigBulletControl.setVelocityX(dynamicVelocityX);
                }
                else {
                    dynamicVelocityX += 2;
                    enemyBigBulletControl.setVelocityX(dynamicVelocityX);
                }

                if (enemyBulletControl.y <= 400) {
                    enemyBigBulletControl.setVelocityY(300);
                }
                else {
                    enemyBigBulletControl.setVelocityY(150);
                }
            }
        });
    }

}

