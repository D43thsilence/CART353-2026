class BulletScene04 extends Phaser.Scene {
    constructor() {
        super({
            key: `BulletScene04`
        });
        this.state = "dialogue";
        this.dialogueText = [];
        this.movementPoints = [];
        this.storedMovementPoints = [];
        this.stars = [];
        this.starsTrails = [];
        this.starAttackTiming = 2000;
        this.starGuidesModifier = 10;
        this.starNumber = 10;
        this.extraAttackModifier = 4;
        this.Timer = 30;
    }
    bullets;
    enemy;
    enemyBullets;
    enemyFiring;
    enemyMoving;
    plasma;
    avatar;
    // stars;
    text;

    create() {
        // Resets important variables to their default states when the scene is created
        this.state = "dialogue";
        this.Timer = 30;

        // Creates the Background
        this.background = this.add.image(400, 375, 'BG_03');
        this.background.scale = 3.3

        loadJSON("https://api.weather.gc.ca/collections/climate-monthly/items?f=json&lang=en-CA&limit=10&properties=COOLING_DEGREE_DAYS,HEATING_DEGREE_DAYS,LOCAL_MONTH,MAX_TEMPERATURE,MEAN_TEMPERATURE,MIN_TEMPERATURE,NORMAL_MEAN_TEMPERATURE,NORMAL_PRECIPITATION,TOTAL_PRECIPITATION,TOTAL_SNOWFALL&skipGeometry=false&sortby=-LOCAL_DATE&offset=0", this.gotData);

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
        this.enemy = this.physics.add.sprite(400, 375, 'Lightqueen', 1);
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

        // Makes the enemy fire bullets
        // this.enemyFiring = this.time.addEvent({
        //     delay: 750,
        //     loop: true,
        //     callback: () => {
        //         this.enemyBullets.fire(this.enemy.x, this.enemy.y + 32, 0, 150);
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
                // this.enemyFiring.remove();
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

        // this.enemyStarsFiring = this.time.addEvent({
        //     delay: 2000,
        //     loop: true,
        //     callback: () => {
        //         for (let i = 0; i < this.stars.length; i++) {
        //             this.enemyBullets.fire(this.stars[i].x, this.stars[i].y, 0, 150);
        //         }
        //     }
        // });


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
            "Enemy: Light floods the world as water flowing downstream.",
            "Enemy: Light can also harm. But through my benevolence, I am willing to help you tame it.",
            "Enemy: People refer to light as guide. But even light itself needs guides sometimes. \nHow many are you willing to give to it?",
            "Enemy: Light comes from a source. How many do you wish to see?",
            "Enemy: Light across space guide all living beings through their movement. But at what cadence? Tell me in milliseconds.",
            "Enemy: Light may bend! But it will always return to its source. Now, go forth and tame it!"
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
                    this.state = "enterStarGuidesParameter";
                }

                else if (this.dialogueIndex === 3) {
                    this.state = "enterStarsParameter";
                }

                else if (this.dialogueIndex === 4) {
                    this.state = "enterAttackSpeedParameter";
                }
            }
        });

        // Enables the player to type out text and set various parameters for the game, such as the speed at which the enemy fires bullets and more
        const textEntry = this.add.text(360, 440, '', { font: '32px Courier', fill: '#ffff00' });

        this.input.keyboard.on('keydown', event => {
            if (this.state === "enterStarGuidesParameter" || this.state === "enterStarsParameter" || this.state === "enterAttackSpeedParameter") {
                if (event.keyCode === 8 && textEntry.text.length > 0 && this.state != "gameplay") {
                    textEntry.text = textEntry.text.substr(0, textEntry.text.length - 1);
                }
                else if (event.keyCode === 32 || (event.keyCode >= 48 && event.keyCode <= 90) && this.state != "gameplay") {
                    textEntry.text += event.key;
                }
                else if (event.keyCode === 13 && this.state != "gameplay") {
                    // Handle Enter key press
                    if (this.state === "enterStarGuidesParameter") {
                        this.starGuidesModifier = parseInt(textEntry.text);
                        textEntry.text = '';
                        this.state = "starGuidesSet";
                    }
                    else if (this.state === "enterStarsParameter") {
                        this.starNumber = parseInt(textEntry.text);
                        textEntry.text = '';
                        this.state = "starsSet";
                    }
                    else if (this.state === "enterAttackSpeedParameter") {
                        this.starAttackTiming = parseInt(textEntry.text);
                        textEntry.text = '';
                        this.state = "attackSpeedParameterSet";
                    }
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
        // this.controlBullets();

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

        if (this.state === "starGuidesSet") {
            // Creates the points where the enemy will fire stars from and guide stars to
            for (let i = 0; i < this.starGuidesModifier; i++) {
                const point = this.add.circle(Phaser.Math.Between(30, 770), Phaser.Math.Between(60, 730), 2, 0x00ff00);
                this.movementPoints.push(point);
            }
            this.state = "dialogue";
        }

        if (this.state === "starsSet") {
            // Makes the enemy create stars at the points
            for (let i = 0; i < this.starNumber; i++) {
                const star = this.physics.add.sprite(this.movementPoints[i].x, this.movementPoints[i].y, 'StarYellowLarge');
                star.setScale(0.5);
                star.setBlendMode(Phaser.BlendModes.SCREEN);
                this.stars.push(star);

                this.physics.add.overlap(this.avatar, star, (avatar, star) => {
                    const { x, y } = star.body.center;

                    star.disableBody(true, true);
                    // this.plasma.setSpeedY(0.2 * bullet.body.velocity.y).emitParticleAt(x, y);
                    this.plasma.emitParticleAt(x, y);
                    this.avatar.lifePoints -= 1;
                });
            }
            this.state = "dialogue";
        }

        if (this.state === "attackSpeedParameterSet") {
            this.enemyStarsMovement = this.time.addEvent({
                delay: this.starAttackTiming,
                loop: true,
                callback: () => {
                    if (this.state === "gameplay") {
                        for (let i = 0; i < this.stars.length; i++) {
                            let movementPoint = this.movementPoints[Phaser.Math.Between(0, this.movementPoints.length - 1)];
                            for (let j = 0; j < this.movementPoints.length; j++) {
                                if (this.storedMovementPoints[j] === movementPoint) {
                                    movementPoint = this.movementPoints[Phaser.Math.Between(0, this.movementPoints.length - 1)];
                                }
                                else {
                                    this.tweens.add({
                                        targets: this.stars[i],
                                        props: {
                                            x: { from: this.stars[i].x, to: movementPoint.x, duration: this.starAttackTiming },
                                            y: { from: this.stars[i].y, to: movementPoint.y, duration: this.starAttackTiming }
                                        },
                                        ease: 'Sine.easeInOut',
                                        yoyo: false,
                                        repeat: 0
                                    });
                                    this.storedMovementPoints.push(movementPoint);
                                    j == 0;
                                }
                            }
                            if (i == this.stars.length - 1) {
                                this.storedMovementPoints = [];
                            }
                            for (let i = 0; i < this.extraAttackModifier; i++) {

                                const starBullet = this.physics.add.sprite(this.stars[i].x, this.stars[i].y, 'OrangeBulletBig');
                                // followingBullet.setBounce(1);
                                // followingBullet.setCollideWorldBounds(true);
                                starBullet.setVelocity(this.stars[i].x - movementPoint.x, this.stars[i].y - movementPoint.y);
                                starBullet.setBodySize(96, 96);
                                starBullet.setBlendMode(Phaser.BlendModes.ADD);
                                this.starsTrails.push(starBullet);

                                this.physics.add.overlap(this.avatar, starBullet, (avatar, starBullet) => {
                                    const { x, y } = starBullet.body.center;

                                    starBullet.disableBody(true, true);
                                    // this.plasma.setSpeedY(0.2 * bullet.body.velocity.y).emitParticleAt(x, y);
                                    this.plasma.emitParticleAt(x, y);
                                    this.avatar.lifePoints -= 1;
                                });
                            }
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
        this.extraAttackModifier = data.features[0].properties.HEATING_DEGREE_DAYS || 4;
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
