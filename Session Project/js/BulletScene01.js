class Bullet extends Phaser.Physics.Arcade.Image {
    fire(x, y, vx, vy) {
        this.enableBody(true, x, y, true, true);
        this.setVelocity(vx, vy);
    }

    onCreate() {
        this.disableBody(true, true);
        this.body.collideWorldBounds = true;
        this.body.onWorldBounds = true;
    }

    onWorldBounds() {
        this.disableBody(true, true);
    }
}

class Bullets extends Phaser.Physics.Arcade.Group {
    constructor(world, scene, config) {
        super(
            world,
            scene,
            { ...config, classType: Bullet, createCallback: Bullets.prototype.onCreate }
        );
    }

    fire(x, y, vx, vy) {
        const bullet = this.getFirstDead(false);

        if (bullet) {
            bullet.fire(x, y, vx, vy);
        }
    }

    onCreate(bullet) {
        bullet.onCreate();
    }

    poolInfo() {
        return `${this.name} total=${this.getLength()} active=${this.countActive(true)} inactive=${this.countActive(false)}`;
    }
}

class BulletScene01 extends Phaser.Scene {
    constructor() {
        super({
            key: `BulletScene01`
        });
        this.followerBullets = [];
        this.state = "dialogue";
        this.dialogueText = [];
        this.attackTiming = 750;
        this.subAttackTiming = 750;
        this.subAttackRedirectTiming = 750;
        this.velocityModifier = 1;
        this.redirectFrequencyModifier = 1;
        this.extraAttackModifier = 4;
        this.redirectLifetime = 2;
        this.Timer = 30;
    }
    bullets;
    enemy;
    enemyBullets;
    enemyBigBullets;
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
        this.background = this.add.image(400, 375, 'BG_07');
        this.background.scale = 2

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
            key: 'RedBulletBig',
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
        // The enemy will fire large projectiles and smaller projectiles will follow close by
        this.enemy = this.physics.add.sprite(400, 150, 'Firelord', 1);
        this.enemy.setBodySize(64, 64);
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

        // Makes the enemy emit aura
        // this.time.addEvent({
        //     delay: 1000,
        //     loop: true,
        //     callback: () => {
        //         this.add.particles(this.enemy.x, this.enemy.y, 'Aura_01', {
        //             alpha: { start: 1, end: 0, ease: 'Cubic.easeIn' },
        //             blendMode: Phaser.BlendModes.SCREEN,
        //             frequency: -1,
        //             lifespan: 500,
        //             radial: false,
        //             scale: { start: 1, end: 5, ease: 'Cubic.easeOut' }
        //         });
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

        // Creates the text that will display the player's life points
        this.HPText = this.add.text(30, 100, '', {
            font: '18px monospace',
            fill: 'aqua',
            backgroundColor: 'grey'
        });

        // Creates the dialogue lines that will be displayed at the beginning of the game
        this.dialogueText = [
            "Enemy: I applaud your courage, but will it appease my boredom?",
            "Enemy: I'll be generous and let you adjust this fight to your liking, but I will not go easy on you.",
            "Enemy: At what cadence do you wish for me to fire my bullets? \nI can fire them at a slow pace, or I can fire them at a fast pace. Tell me in milliseconds.",
            "Enemy: I can make my bullets create smaller ones too you know? But at what timing? Tell me in milliseconds.",
            "Enemy: My bullets also don't just fly in straight lines. At what rate should I adjust their behavior? Tell me in milliseconds.",
            "Enemy: Wait, I can't let you tell me how to fight?! Enough! Prepare to be defeated!"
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
                    this.state = "enterAttackSpeedParameter";
                }

                if (this.dialogueIndex === 3) {
                    this.state = "enterSubAttackSpeedParameter";
                }

                if (this.dialogueIndex === 4) {
                    this.state = "enterSubAttackRedirectParameter";
                }
            }
        });

        // Enables the player to type out text and set various parameters for the game, such as the speed at which the enemy fires bullets and more
        this.textEntry = this.add.text(360, 440, '', { font: '32px Courier', fill: '#ffff00' });


        this.input.keyboard.on('keydown', event => {
            if (this.state === "enterAttackSpeedParameter" || this.state === "enterSubAttackSpeedParameter" || this.state === "enterSubAttackRedirectParameter") {
                if (event.keyCode === 8 && this.textEntry.text.length > 0 && this.state != "gameplay") {
                    this.textEntry.text = this.textEntry.text.substr(0, this.textEntry.text.length - 1);
                }
                else if (event.keyCode === 32 || (event.keyCode >= 48 && event.keyCode <= 90) && this.state != "gameplay") {
                    this.textEntry.text += event.key;
                }
                else if (event.keyCode === 13 && this.state != "gameplay") {
                    // Handle Enter key press
                    if (this.state === "enterAttackSpeedParameter") {
                        this.attackTiming = parseInt(this.textEntry.text);
                        this.textEntry.text = '';
                        this.state = "attackSpeedParameterSet";
                    }
                    else if (this.state === "enterSubAttackSpeedParameter") {
                        this.subAttackTiming = parseInt(this.textEntry.text);
                        this.textEntry.text = '';
                        this.state = "subAttackSpeedParameterSet";
                    }
                    else if (this.state === "enterSubAttackRedirectParameter") {
                        this.subAttackRedirectTiming = parseInt(this.textEntry.text);
                        this.textEntry.text = '';
                        this.state = "subAttackRedirectParameterSet";
                    }
                }
            }
        });

        this.physics.world.on('worldbounds', (body) => {
            body.gameObject.onWorldBounds();
        });
    }

    update(time, delta) {
        if (this.avatar.lifePoints <= 0) {
            this.scene.start('Play');
        };

        if (this.state === "gameplay" && this.avatar.lifePoints >= 0) {
            this.handleInput();
            // this.handlePlayerAnimations();
        };

        this.createAttackEvents();
        // this.controlBullets();

        // this.stars.y += 1;
        // this.stars.y %= 512;

        this.HPText.setText(this.avatar.lifePoints + " HP");
        this.TimerText.setText("Time left: " + this.Timer);
        // this.text.setText([this.bullets.poolInfo(), this.enemyBullets.poolInfo()]);
    }

    handleInput() {
        // Handles player 1's movement and the size changes and attacks of both players
        this.input.keyboard.on('keydown', event => {

            if (event.keyCode === 87) {
                this.avatar.setGravityY(-this.avatar.speed);
            }
            else if (event.keyCode === 83) {
                this.avatar.setGravityY(this.avatar.speed);
            }

            else if (event.keyCode === 65) {
                this.avatar.setGravityX(-this.avatar.speed);
                this.avatar.flipX = false;
            }

            else if (event.keyCode === 68) {
                this.avatar.setGravityX(this.avatar.speed);
                this.avatar.flipX = true;
            }
        });

        // Makes player 1 stop moving when the movement keys are released
        this.input.keyboard.on('keyup', event => {

            if (event.keyCode === 87) {
                this.avatar.setGravityY(0);
                this.avatar.setVelocityY(0);
            }
            else if (event.keyCode === 83) {
                this.avatar.setGravityY(0);
                this.avatar.setVelocityY(0);
            }

            else if (event.keyCode === 65) {
                this.avatar.setGravityX(0);
                this.avatar.setVelocityX(0);
            }

            else if (event.keyCode === 68) {
                this.avatar.setGravityX(0);
                this.avatar.setVelocityX(0);
            }
        });
    }

    handlePlayerAnimations() {
        if (this.avatar.body.velocity.x > 0 || this.avatar.body.velocity.x < 0 || this.avatar.body.velocity.y > 0 || this.avatar.body.velocity.y < 0) {
            this.walk = true;
            this.avatar.play('run animation', true);
        }
        else {
            this.walk = false;
            this.avatar.play('idle animation', true);
        }
    }

    createAttackEvents() {
        if (this.state === "attackSpeedParameterSet") {
            this.enemyFiring = this.time.addEvent({
                delay: this.attackTiming,
                loop: true,
                callback: () => {
                    if (this.state === "gameplay") {
                        this.enemyBullets.fire(this.enemy.x, this.enemy.y + 32, Phaser.Math.Between(-100, 100), Phaser.Math.Between(50, 120));

                        const enemyBulletControl = this.enemyBullets.getChildren();
                        enemyBulletControl.forEach(enemyBulletControl => {
                            enemyBulletControl.setBlendMode(Phaser.BlendModes.SCREEN);
                        });
                    }
                }
            });
            this.state = "dialogue";
        }

        if (this.state === "subAttackSpeedParameterSet") {
            // Makes the bullets fired by the enemy spawn smaller bullets that follow the player
            this.time.addEvent({
                delay: this.subAttackTiming,
                loop: true,
                callback: () => {
                    if (this.state === "gameplay") {
                        const enemyBulletControl = this.enemyBullets.getChildren();
                        enemyBulletControl.forEach(enemyBulletControl => {
                            for (let i = 0; i < this.extraAttackModifier; i++) {
                                if (enemyBulletControl.active) {
                                    const followingBullet = this.physics.add.sprite(enemyBulletControl.x, enemyBulletControl.y, 'RedBulletMedium');
                                    // followingBullet.setBounce(1);
                                    // followingBullet.setCollideWorldBounds(true);
                                    followingBullet.setBodySize(32, 32);
                                    followingBullet.setVelocity(Phaser.Math.Between(-200, 200), Phaser.Math.Between(-200, 200));
                                    followingBullet.setBlendMode(Phaser.BlendModes.SCREEN);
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
                                };
                            }
                        });
                    }
                }
            });
            this.state = "dialogue";
        }

        if (this.state === "subAttackRedirectParameterSet") {
            this.time.addEvent({
                delay: this.subAttackRedirectTiming,
                loop: true,
                callback: () => {
                    if (this.state === "gameplay") {
                        for (let i = 0; i < this.followerBullets.length; i++) {
                            if (this.redirectLifetime <= 0) {
                                this.followerBullets[i].disableBody(true, true);
                                this.redirectLifetime = 2;
                            }
                            else {
                                this.redirectLifetime--;
                                this.followerBullets[i].setVelocity((this.avatar.x - this.followerBullets[i].x) * 0.5 + Phaser.Math.Between(-150, 150), (this.avatar.y - this.followerBullets[i].y) * 0.5 + Phaser.Math.Between(-150, 150));
                            }
                        }
                    }
                }
            });
            this.state = "dialogue";
        }
    }

    textEntryHandler() {
        if (this.state === "enterAttackSpeedParameter" || this.state === "enterSubAttackSpeedParameter") {
            this.input.keyboard.on('keydown', event => {
                if (event.keyCode === 8 && this.textEntry.text.length > 0 && this.state != "gameplay") {
                    this.textEntry.text = this.textEntry.text.substr(0, this.textEntry.text.length - 1);
                }
                else if (event.keyCode === 32 || (event.keyCode >= 48 && event.keyCode <= 90) && this.state != "gameplay") {
                    this.textEntry.text += event.key;
                }
                else if (event.keyCode === 13 && this.state != "gameplay") {
                    // Handle Enter key press
                    if (this.state === "enterAttackSpeedParameter") {
                        this.attackTiming = parseInt(this.textEntry.text);
                        this.textEntry.text = '';
                        this.state = "attackSpeedParameterSet";
                    }
                    else if (this.state === "enterSubAttackSpeedParameter") {
                        this.subAttackTiming = parseInt(this.textEntry.text);
                        this.textEntry.text = '';
                        this.state = "subAttackSpeedParameterSet";
                    }
                }
            });
        }
    }

    gotData(data) {
        console.log(data);
        // console.log(data.features[0], properties.TEMP);
        // Update the velocity modifier based on the received data
        this.velocityModifier = data.features[0].properties.TEMP || 1;
        this.extraAttackModifier = data.features[0].properties.TEMP || 4;
    }

    // Controls the movement of bullets fired by both the player and the enemy
    controlBullets() {

        // Creates an array containing the bullets fired by the player and controls their behavior
        const bulletControl = this.bullets.getChildren();
        bulletControl.forEach(bulletControl => {
            if (bulletControl.active) {
                if (bulletControl.y >= 400) {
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
                enemyBulletControl.setGravityY(50);
                if (enemyBulletControl.x >= 400) {
                    enemyBulletControl.setGravityX(-50);
                }
                else {
                    enemyBulletControl.setGravityX(50);
                }

                // if (enemyBulletControl.y <= 400) {
                //     enemyBulletControl.setVelocityY(300);
                // }
                // else {
                //     enemyBulletControl.setVelocityY(150);
                // }

                // for (let i = 0, len = enemyBulletControl.length; i < len; i++) {
                // for (let i = 0; i < 4; i++) {

                //     const followingBullet = this.physics.add.sprite(enemyBulletControl.x, enemyBulletControl.y, 'bullet');
                //     // followingBullet.setBounce(1);
                //     // followingBullet.setCollideWorldBounds(true);
                //     followingBullet.setVelocity(Phaser.Math.Between(-200, 200), Phaser.Math.Between(-200, 200));


                //     this.physics.add.overlap(this.avatar, followingBullet, (avatar, followingBullet) => {
                //         const { x, y } = followingBullet.body.center;

                //         followingBullet.disableBody(true, true);
                //         // this.plasma.setSpeedY(0.2 * bullet.body.velocity.y).emitParticleAt(x, y);
                //         this.plasma.emitParticleAt(x, y);
                //         this.avatar.lifePoints -= 1;

                // if (avatar.lifePoints <= 0) {

                // };
                //     });
                //     this.followerBullets.push(followingBullet);
                //     // if (i == 4) {
                //     //     i = 0;
                //     // }
                // }
                // this.time.addEvent({
                //     delay: 750,
                //     loop: true,
                // repeat: 9, 
                //     callback: () => {
                //         this.enemyBullets.fire(enemyBulletControl.x, enemyBulletControl.y, Phaser.Math.Between(-200, 200), Phaser.Math.Between(-200, 200));
                //     }
                // });
            }
        });

        // Creates an array containing the bigger bullets fired by the enemy and controls their behavior
        // const enemyBigBulletControl = this.enemyBigBullets.getChildren();
        // enemyBigBulletControl.forEach(enemyBigBulletControl => {
        //     if (enemyBigBulletControl.active) {
        //         let dynamicVelocityX = 0;
        //         if (enemyBigBulletControl.x >= 400) {
        //             dynamicVelocityX -= 2;
        //             enemyBigBulletControl.setVelocityX(dynamicVelocityX);
        //         }
        //         else {
        //             dynamicVelocityX += 2;
        //             enemyBigBulletControl.setVelocityX(dynamicVelocityX);
        //         }

        //         if (enemyBulletControl.y <= 400) {
        //             enemyBigBulletControl.setVelocityY(300);
        //         }
        //         else {
        //             enemyBigBulletControl.setVelocityY(150);
        //         }
        //     }
        // });
    }

}

