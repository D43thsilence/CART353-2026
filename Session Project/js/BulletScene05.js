class BulletScene05 extends Phaser.Scene {
    constructor() {
        super({
            key: `BulletScene05`
        });
        this.state = "dialogue";
        this.dialogueText = [];
        this.summons = [];
        this.summonsBullets = [];
        this.summonAttackTiming = 550;
        this.summonVelocityModifier = 1;
        this.bulletVelocityModifier = 1;
        this.redirectFrequencyModifier = 1;
        this.extraAttackModifier = 4;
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
        // Creates the Background
        this.stars = this.add.blitter(0, 0, 'starfield');
        this.stars.create(0, 0);
        this.stars.create(0, -512);

        // Creates the the player avatar and his collisions
        this.avatar = this.physics.add.sprite(200, 350, `playerCharacterIdle`);
        this.avatar.scale = 1;
        this.avatar.speed = 500;
        this.avatar.setMaxVelocity(140, 140);
        this.avatar.lifePoints = 3;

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

        this.enemySummonBullets = this.add.existing(
            new Bullets(this.physics.world, this, { name: 'enemySummonBullets' })
        );
        this.enemySummonBullets.createMultiple({
            key: 'enemySummonBullet',
            quantity: 5
        });

        // Sets up the player's camera
        this.cameras.main.setSize(800, 750);
        // this.cameras.main.startFollow(this.avatar, 1, 1);
        // this.cameras.main.setZoom(3);
        this.cameras.main.setBounds(0, 0, 800, 750);


        // Creates the pixelated transition & visual effect when exiting the title screen and entering the game
        const fxCamera = this.cameras.main.postFX.addPixelate(10);
        this.add.tween({
            targets: fxCamera,
            duration: 700,
            amount: -1,
        });

        // Sets the bounds of the world
        this.physics.world.setBounds(0, 0, 800, 750);
        this.avatar.setCollideWorldBounds(true);


        // creates the enemey and makes him move and fire
        this.enemy = this.physics.add.sprite(400, 375, 'enemy', 1);
        this.enemy.setBodySize(160, 64);
        // Hit points
        this.enemy.state = 5;

        // this.enemyMoving = this.tweens.add({
        //     targets: this.enemy.body.velocity,
        //     props: {
        //         x: { from: 150, to: -150, duration: 4000 },
        //         y: { from: 50, to: -50, duration: 2000 }
        //     },
        //     ease: 'Sine.easeInOut',
        //     yoyo: true,
        //     repeat: -1
        // });

        // Makes the enemy fire bullets
        // this.enemyFiring = this.time.addEvent({
        //     delay: 750,
        //     loop: true,
        //     callback: () => {

        //         this.enemyBullets.fire(this.enemy.x, this.enemy.y + 32, 0, 150);
        //     }
        // });

        // Creates the summons
        for (let i = 0; i <= 3; i++) {
            if (i == 0) {
                const summon = this.physics.add.sprite(30, 60, 'enemySummon', 1);
                summon.setBodySize(64, 64);
                this.summons.push(summon);
            }
            else if (i == 1) {
                const summon = this.physics.add.sprite(770, 60, 'enemySummon', 1);
                summon.setBodySize(64, 64);
                this.summons.push(summon);
            }
            else if (i == 2) {
                const summon = this.physics.add.sprite(770, 730, 'enemySummon', 1);
                summon.setBodySize(64, 64);
                this.summons.push(summon);
            }
            else if (i == 3) {
                const summon = this.physics.add.sprite(30, 730, 'enemySummon', 1);
                summon.setBodySize(64, 64);
                this.summons.push(summon);
            }
        }

        // Creates the hit effects
        this.plasma = this.add.particles(0, 0, 'marisaProjectile', {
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

        this.HPText = this.add.text(0, 100, '', {
            font: '16px monospace',
            fill: 'aqua'
        });

        this.stats = this.add.text(100, 700, '', {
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


        // Creates the dialogue lines that will be displayed at the beginning of the game
        this.dialogueText = [
            "Enemy: I applaud your courage, but will it appease my boredom?",
            "Enemy: I'll be generous and let you adjust this fight to your liking, but I will not go easy on you.",
            "Enemy: At what cadence do you wish for me to fire my bullets? I can fire them at a slow pace, or I can fire them at a fast pace. Tell me in milliseconds.",
            "Enemy: Prepare to be defeated!"
        ];

        // Displays the dialogue lines at the beginning of the game
        this.dialogueIndex = 0;
        this.dialogueBox = this.add.text(400, 700, this.dialogueText[this.dialogueIndex], {
            font: '20px monospace',
            fill: 'white',
            backgroundColor: 'green',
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
                    this.bullets.fire(this.avatar.x, this.avatar.y, 0, -300);
                }

                if (this.dialogueIndex === 2) {
                    this.state = "enterSummonAttackSpeed";
                }

                // else if (this.dialogueIndex === 3) {
                //     this.state = "enterSummonAttackVelocityParameter";
                // }

                else if (this.dialogueIndex === 3) {
                    this.state = "enterSummonSpeedParameter";
                }

                // else if (this.dialogueIndex === 3) {
                //     this.state = "enterSubAttackSpeedParameter";
                // }
            }
        });

        // Enables the player to type out text and set various parameters for the game, such as the speed at which the enemy fires bullets and more
        const textEntry = this.add.text(400, 400, '', { font: '32px Courier', fill: '#ffff00' });

        if (this.state === "enterSummonAttackSpeed" || this.state === "enterSummonAttackVelocityParameter" || this.state === "enterSummonSpeedParameter" || this.state === "enterSubAttackSpeedParameter") {
            this.input.keyboard.on('keydown', event => {
                if (event.keyCode === 8 && textEntry.text.length > 0 && this.state != "gameplay") {
                    textEntry.text = textEntry.text.substr(0, textEntry.text.length - 1);
                }
                else if (event.keyCode === 32 || (event.keyCode >= 48 && event.keyCode <= 90) && this.state != "gameplay") {
                    textEntry.text += event.key;
                }
                else if (event.keyCode === 13 && this.state != "gameplay") {
                    // Handle Enter key press
                    if (this.state === "enterSummonAttackSpeed") {
                        this.summonAttackTiming = parseInt(textEntry.text);
                        textEntry.text = '';
                        this.bulletVelocityModifier = parseInt(textEntry.text);
                        this.state = "summonAttackSpeedSet";
                    }
                    // else if (this.state === "enterSummonAttackVelocityParameter") {
                    //     this.bulletVelocityModifier = parseInt(textEntry.text);
                    //     textEntry.text = '';
                    //     this.state = "summonAttackVelocityParameterSet";
                    // }
                    else if (this.state === "enterSummonSpeedParameter") {
                        this.summonVelocityModifier = parseInt(textEntry.text);
                        textEntry.text = '';
                        this.state = "summonSpeedParameterSet";
                    }
                    else if (this.state === "enterSubAttackSpeedParameter") {
                        this.subAttackTiming = parseInt(textEntry.text);
                        textEntry.text = '';
                        this.state = "subAttackSpeedParameterSet";
                    }
                }
            });
        }
    }

    update() {
        if (this.avatar.lifePoints >= 0) {
            this.handleInput();
        };

        this.controlBullets();
        this.controlSummons();

        // this.stars.y += 1;
        // this.stars.y %= 512;

        this.text.setText([this.bullets.poolInfo(), this.enemyBullets.poolInfo()]);

        this.HPText.setText(this.avatar.lifePoints + " HP");

        this.stats.setText(this.avatar.x + " " + this.avatar.y + " " + this.avatar.body.velocity.x + " " + this.avatar.body.velocity.y);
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
            }

            else if (event.keyCode === 68) {
                this.walk = true;
                this.avatar.setGravityX(this.avatar.speed);
            }
            if (this.avatar.anims.getName() === 'idle animation') {
                this.avatar.play('run animation');
            };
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

            if (this.avatar.anims.getName() === 'run animation') {
                this.avatar.play('idle animation');
            };
        });
    }

    createAttackEvents() {
        if (this.state === "summonAttackSpeedSet") {
            // Makes the summons fire bullets
            this.enemySummonFiring = this.time.addEvent({
                delay: this.summonAttackTiming,
                loop: true,
                callback: () => {
                    if (this.state === "gameplay") {
                        for (let i = 0; i < this.summons.length; i++) {
                            const summon = this.summons[i];
                            if (summon.active) {
                                const summonsBullet = this.physics.add.sprite(summon.x, summon.y, 'bullet');
                                // summonsBullet.setBounce(1);
                                // summonsBullet.setCollideWorldBounds(true);
                                summonsBullet.setVelocity((this.enemy.x - summonsBullet.x) * this.bulletVelocityModifier, (this.enemy.y - summonsBullet.y) * this.bulletVelocityModifier);
                                this.summonsBullets.push(summonsBullet);

                                this.physics.add.overlap(this.avatar, summonsBullet, (avatar, summonsBullet) => {
                                    const { x, y } = summonsBullet.body.center;

                                    summonsBullet.disableBody(true, true);
                                    // this.plasma.setSpeedY(0.2 * bullet.body.velocity.y).emitParticleAt(x, y);
                                    this.plasma.emitParticleAt(x, y);
                                    this.avatar.lifePoints -= 1;

                                    // if (avatar.lifePoints <= 0) {

                                    // };
                                });
                            };
                        }
                    }
                }
            });
        }

    }

    controlSummons() {
        for (let i = 0; i < this.summons.length; i++) {
            const summon = this.summons[i];
            if (summon.active) {
                if (summon.x <= 30 && summon.y <= 60) {
                    summon.setVelocityX(100 * this.summonVelocityModifier);
                    summon.setVelocityY(0);
                }
                else if (summon.x >= 770 && summon.y <= 60) {
                    summon.setVelocityX(0);
                    summon.setVelocityY(100 * this.summonVelocityModifier);
                }
                else if (summon.x >= 770 && summon.y >= 730) {
                    summon.setVelocityX(-100 * this.summonVelocityModifier);
                    summon.setVelocityY(0);
                }
                else if (summon.x <= 30 && summon.y >= 730) {
                    summon.setVelocityX(0);
                    summon.setVelocityY(-100 * this.summonVelocityModifier);
                }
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

        // Creates an array containing the bullets fired by the summons and controls their behavior
        // for (let i = 0; i < this.summonsBullets.length; i++) {
        //     const summonsBulletControl = this.summonsBullets[i];
        //     if (summonsBulletControl.active) {
        //         if (summonsBulletControl.x >= 400) {
        //             summonsBulletControl.setVelocityX(20);
        //         }
        //         else {
        //             summonsBulletControl.setVelocityX(-20);
        //         }

        //         if (summonsBulletControl.y <= 400) {
        //             summonsBulletControl.setVelocityY(300);
        //         }
        //         else {
        //             summonsBulletControl.setVelocityY(150);
        //         }
        //     }
        // }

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

