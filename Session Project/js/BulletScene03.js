class BulletScene03 extends Phaser.Scene {
    constructor() {
        super({
            key: `BulletScene03`
        });
        this.state = "dialogue";
        this.dialogueText = [];
        this.movementPoints = [];
        this.storedMovementPoints = [];
        this.followerBullets = [];
        this.attackTiming = 1000;
        this.subAttackTiming = 1550;
        this.explodeAttackTiming = 3000;
        this.extraAttackModifier = 10;
        this.velocityModifier = 20;
        this.explosionCountdown = 3;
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

    create() {
        // Resets important variables to their default states when the scene is created
        this.state = "dialogue";
        this.Timer = 30;

        // Creates the Background
        this.background = this.add.image(400, 375, 'Sky_02');
        this.background.scale = 3.3

        // Creates the the player avatar and his collisions
        this.avatar = this.physics.add.sprite(400, 600, `playerCharacterIdle`);
        this.avatar.scale = 1;
        this.avatar.speed = 500;
        this.avatar.setMaxVelocity(140, 140);
        this.avatar.lifePoints = 5;

        loadJSON("https://api.weather.gc.ca/collections/climate-monthly/items?f=json&lang=en-CA&limit=10&properties=COOLING_DEGREE_DAYS,HEATING_DEGREE_DAYS,LOCAL_MONTH,MAX_TEMPERATURE,MEAN_TEMPERATURE,MIN_TEMPERATURE,NORMAL_MEAN_TEMPERATURE,NORMAL_PRECIPITATION,TOTAL_PRECIPITATION,TOTAL_SNOWFALL&skipGeometry=false&sortby=-LOCAL_DATE&offset=0", this.gotData);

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
            key: 'enemyBullet',
            quantity: 5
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


        // creates the enemy
        this.enemy = this.physics.add.sprite(400, 375, 'Waterqueen', 1);
        this.enemy.setBodySize(160, 64);
        // Hit points
        this.enemy.state = 5;


        // // Makes the enemy fire bullets
        // this.enemyFiring = this.time.addEvent({
        //     delay: 750,
        //     loop: true,
        //     callback: () => {
        //         if (this.state === "gameplay") {
        //             this.enemyBullets.fire(this.enemy.x, this.enemy.y + 32, 0, 150);
        //         }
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
            fill: 'aqua',
            backgroundColor: 'grey',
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
            this.avatar.lifePoints -= 1;

            // if (avatar.lifePoints <= 0) {

            // };
        });

        this.physics.add.overlap(this.avatar, this.enemyBigBullets, (avatar, bullet) => {
            const { x, y } = bullet.body.center;

            bullet.disableBody(true, true);
            // this.plasma.setSpeedY(0.2 * bullet.body.velocity.y).emitParticleAt(x, y);
            this.plasma.emitParticleAt(x, y);
            this.avatar.lifePoints -= 1;

            // if (avatar.lifePoints <= 0) {

            // };
        });

        this.physics.world.on('worldbounds', (body) => {
            body.gameObject.onWorldBounds();
        });

        // Creates the text that will display the player's life points
        this.HPText = this.add.text(30, 100, '', {
            font: '18px monospace',
            fill: 'aqua',
            backgroundColor: 'grey'
        });


        // Creates the dialogue lines that will be displayed at the beginning of the game
        this.dialogueText = [
            "Enemy: I... I don't really feel good doing this. But if I must, I will!",
            "Enemy: I know! We'll just fight on your terms instead! \nTh-Then it won't be my fault if you get hurt.",
            "Enemy: I swim t-towards predetermined points. \nTell me how many should I set up. \nI usually set up 60 of these...",
            "Enemy: Done! At what rhythm sh-sh-should I swim towards these points? \nTell me in milliseconds. 2000 milliseconds should be alright...",
            "Enemy: H-How fast do you want me to attack you? Tell me in milliseconds. \nI would recommend you use the same number you entered previously, or else it may be too difficult for you...",
            "Enemy: M-M-My attacks won't follow you. They only f-follow me instead. But at what rhythm? T-Tell me in milliseconds. \nI prefer 2500...",
            // "Enemy: My attacks split up too? But with what timing? T-Tell me in milliseconds. \n 3000 seems comfortable...",
            "Enemy: Everything is as you wish now. Please don't lose!"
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
                    this.state = "enterMovementPointsParameter";
                }

                else if (this.dialogueIndex === 3) {
                    this.state = "enterMovementRhythmParameter";
                }

                else if (this.dialogueIndex === 4) {
                    this.state = "enterAttackSpeedParameter";
                }

                else if (this.dialogueIndex === 5) {
                    this.state = "enterSubAttackSpeedParameter";
                }
                // else if (this.dialogueIndex === 6) {
                //     this.state = "enterExplodeAttackSpeedParameter";
                // }
            }
        });

        // Enables the player to type out text and set various parameters for the game, such as the speed at which the enemy fires bullets and more
        const textEntry = this.add.text(360, 440, '', { font: '32px Courier', fill: '#ffff00' });


        this.input.keyboard.on('keydown', event => {
            if (this.state === "enterMovementPointsParameter" || this.state === "enterMovementRhythmParameter" || this.state === "enterAttackSpeedParameter" || this.state === "enterSubAttackSpeedParameter" || this.state === "enterExplodeAttackSpeedParameter") {
                if (event.keyCode === 8 && textEntry.text.length > 0 && this.state != "gameplay") {
                    textEntry.text = textEntry.text.substr(0, textEntry.text.length - 1);
                }
                else if (event.keyCode === 32 || (event.keyCode >= 48 && event.keyCode <= 90) && this.state != "gameplay") {
                    textEntry.text += event.key;
                }
                else if (event.keyCode === 13 && this.state != "gameplay") {
                    // Handle Enter key press
                    if (this.state === "enterMovementPointsParameter") {
                        this.movementPointsModifier = parseInt(textEntry.text);
                        textEntry.text = '';
                        this.state = "movementPointsSet";
                    }
                    else if (this.state === "enterMovementRhythmParameter") {
                        this.enemyMovementTiming = parseInt(textEntry.text);
                        textEntry.text = '';
                        this.state = "movementRhythmSet";
                    }
                    else if (this.state === "enterAttackSpeedParameter") {
                        this.attackTiming = parseInt(textEntry.text);
                        textEntry.text = '';
                        this.state = "attackSpeedParameterSet";
                    }
                    else if (this.state === "enterSubAttackSpeedParameter") {
                        this.subAttackTiming = parseInt(textEntry.text);
                        textEntry.text = '';
                        this.state = "subAttackSpeedParameterSet";
                    }
                    // else if (this.state === "enterExplodeAttackSpeedParameter") {
                    //     this.explodeAttackTiming = parseInt(textEntry.text);
                    //     textEntry.text = '';
                    //     this.state = "explodeAttackSpeedParameterSet";
                    // }
                }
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
        this.controlBullets();

        // this.stars.y += 1;
        // this.stars.y %= 512;

        this.TimerText.setText("Time left: " + this.Timer);
        this.HPText.setText(this.avatar.lifePoints + " HP");
        // this.text.setText([this.bullets.poolInfo(), this.enemyBullets.poolInfo()]);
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

    createAttackEvents() {
        if (this.state === "movementPointsSet") {
            // Creates the points where the enemy move to
            for (let i = 0; i < this.movementPointsModifier; i++) {
                const point = this.add.circle(Phaser.Math.Between(30, 770), Phaser.Math.Between(60, 730), 2, 0x00ff00);
                this.movementPoints.push(point);
            }
            this.state = "dialogue";
        }

        // Makes the enemy move from one point to another every 2 seconds and makes sure that the enemy doesn't move to the same point twice in a row
        if (this.state === "movementRhythmSet") {
            this.enemyMovement = this.time.addEvent({
                delay: this.enemyMovementTiming,
                loop: true,
                callback: () => {
                    if (this.state === "gameplay") {
                        let movementPoint = this.movementPoints[Phaser.Math.Between(0, this.movementPoints.length - 1)];
                        for (let i = 0; i < this.movementPoints.length; i++) {
                            if (this.storedMovementPoints[i] === movementPoint) {
                                movementPoint = this.movementPoints[Phaser.Math.Between(0, this.movementPoints.length - 1)];
                            }
                            else {
                                this.tweens.add({
                                    targets: this.enemy,
                                    props: {
                                        x: { from: this.enemy.x, to: movementPoint.x, duration: this.enemyMovementTiming },
                                        y: { from: this.enemy.y, to: movementPoint.y, duration: this.enemyMovementTiming }
                                    },
                                    ease: 'Sine.easeInOut',
                                    yoyo: false,
                                    repeat: 0
                                });
                                this.storedMovementPoints.push(movementPoint);
                                i == 0;
                            }
                        }
                    }
                }
            });
            this.state = "dialogue";
        }
        // Makes the enemy fire bullets that follow them every 1.5 seconds.
        if (this.state === "attackSpeedParameterSet") {
            this.time.addEvent({
                delay: this.attackTiming,
                loop: true,
                callback: () => {
                    for (let i = 0; i < this.extraAttackModifier; i++) {
                        if (this.state === "gameplay") {
                            const followingBullet = this.physics.add.sprite(this.enemy.x, this.enemy.y, 'BlueBulletMedium');
                            // followingBullet.setBounce(1);
                            // followingBullet.setCollideWorldBounds(true);
                            followingBullet.setVelocity(this.enemy.x - followingBullet.x + Phaser.Math.Between(-50, 50), this.enemy.y - followingBullet.y + Phaser.Math.Between(-50, 50));
                            followingBullet.setBodySize(96, 96);
                            followingBullet.setBlendMode(Phaser.BlendModes.ADD);
                            this.followerBullets.push(followingBullet);

                            this.physics.add.overlap(this.avatar, followingBullet, (avatar, followingBullet) => {
                                const { x, y } = followingBullet.body.center;

                                followingBullet.disableBody(true, true);
                                // this.plasma.setSpeedY(0.2 * bullet.body.velocity.y).emitParticleAt(x, y);
                                this.plasma.emitParticleAt(x, y);
                                this.avatar.lifePoints -= 1;

                                // if (avatar.lifePoints <= 0) {

                                // };
                            });
                        }
                    };
                }
            });
            this.state = "dialogue";
        }

        if (this.state === "subAttackSpeedParameterSet") {
            // Makes the bullets fired by the enemy follow the enemy's position every 1.5 seconds
            this.time.addEvent({
                delay: this.subAttackTiming,
                loop: true,
                callback: () => {
                    if (this.state === "gameplay") {
                        for (let i = 0; i < this.followerBullets.length; i++) {
                            this.followerBullets[i].setVelocity(this.enemy.x - this.followerBullets[i].x + Phaser.Math.Between(-this.velocityModifier, this.velocityModifier), this.enemy.y - this.followerBullets[i].y + Phaser.Math.Between(-this.velocityModifier, this.velocityModifier));
                        }
                    }
                }
            });
            this.state = "dialogue";
        }

        if (this.state === "explodeAttackSpeedParameterSet") {
            this.time.addEvent({
                delay: this.explodeAttackTiming,
                loop: true,
                callback: () => {
                    if (this.state === "gameplay") {
                        this.explosionCountdown--;
                        if (this.explosionCountdown <= 0) {
                            for (let i = 0; i < this.followerBullets.length; i++) {
                                const followerBullet = this.followerBullets[i];
                                if (followerBullet.active) {
                                    for (let j = 0; j < this.extraAttackModifier; j++) {
                                        const explodeBullet = this.physics.add.sprite(followerBullet.x, followerBullet.y, 'BlueBulletMedium', 1);
                                        // summonsBullet.setBounce(1);
                                        // summonsBullet.setCollideWorldBounds(true);
                                        explodeBullet.setVelocity(Phaser.Math.Between(-100, 100) * this.bulletVelocityModifier, Phaser.Math.Between(-100, 100) * this.bulletVelocityModifier);
                                        explodeBullet.setBodySize(32, 32);
                                        explodeBullet.setBlendMode(Phaser.BlendModes.ADD);

                                        this.physics.add.overlap(this.avatar, explodeBullet, (avatar, explodeBullet) => {
                                            const { x, y } = explodeBullet.body.center;

                                            explodeBullet.disableBody(true, true);
                                            // this.plasma.setSpeedY(0.2 * bullet.body.velocity.y).emitParticleAt(x, y);
                                            this.plasma.emitParticleAt(x, y);
                                            this.avatar.lifePoints -= 1;
                                        });
                                    }
                                    followerBullet.disableBody(true, true);
                                }
                            }
                            this.explosionCountdown = 3;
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
        this.extraAttackModifier = data.features[0].properties.TOTAL_PRECIPITATION || 6;
        this.velocityModifier = data.features[0].properties.NORMAL_PRECIPITATION || 1;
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

                if (enemyBigBulletControl.y <= 400) {
                    enemyBigBulletControl.setVelocityY(300);
                }
                else {
                    enemyBigBulletControl.setVelocityY(150);
                }
            }
        });

        for (let i = 0; i < this.followerBullets.length; i++) {
            // this.followerBullets[i].setVelocity(this.enemy.x - this.followerBullets[i].x + Phaser.Math.Between(-200, 200), this.enemy.y - this.followerBullets[i].y + Phaser.Math.Between(-200, 200));
            // if (this.followerBullets[i].active) {
            //     let dynamicVelocityX = 0;
            //     if (this.followerBullets[i].x >= 400) {
            //         dynamicVelocityX -= 2;
            //         this.followerBullets[i].setVelocityX(dynamicVelocityX);
            //     }
            //     else {
            //         dynamicVelocityX += 2;
            //         this.followerBullets[i].setVelocityX(dynamicVelocityX);
            //     }

            //     if (this.followerBullets[i].y <= 400) {
            //         this.followerBullets[i].setVelocityY(300);
            //     }
            //     else {
            //         this.followerBullets[i].setVelocityY(150);
            //     }
            // }
        }
    }
}

