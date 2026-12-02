class Boot extends Phaser.Scene {

    constructor() {
        super({
            key: `boot`
        });
    }

    // Preloads all assets
    preload() {
        // Creates a loading bar
        const progress = this.add.graphics();

        this.load.on('progress', value => {
            progress.clear();
            progress.fillStyle(0xffffff, 1);
            progress.fillRect(0, 270, 800 * value, 60);

        });

        // Loads the images and sprite sheets
        this.load.setPath('assets/images/');
        this.load.image(`BG_01`, `BG_01.png`);
        this.load.image(`BG_02`, `BG_02.png`);
        this.load.image(`BG_03`, `BG_03.png`);
        this.load.image(`BG_04`, `BG_04.png`);
        this.load.image(`BG_05`, `BG_05.png`);
        this.load.image(`BG_07`, `BG_07.png`);
        this.load.image(`Sky_02`, `Sky_02.png`);
        this.load.image(`LensFlare`, `LensFlare.png`);

        // this.load.image(`tiles`, `Dungeon_01 Tileset.png`);

        this.load.spritesheet(`playerCharacterIdle`, `Protagonist.png`, {
            frameWidth: 64,
            frameHeight: 64,
            endFrame: 0
        });

        this.load.image(`RedBulletBig`, `RedBulletBig.png`);
        this.load.image(`RedBulletMedium`, `RedBulletMedium.png`);

        this.load.image(`BlueBulletBig_Alt`, `BlueBulletBig_Alt.png`);
        this.load.image(`BlueBulletMedium`, `BlueBulletMedium.png`);
        this.load.image(`BlueBulletBig`, `BlueBulletBig.png`);


        this.load.image(`StarYellowLarge`, `StarYellowLarge.png`);
        this.load.image(`OrangeBulletBig`, `OrangeBulletBig.png`);

        this.load.image(`Star`, `Star.png`);
        this.load.image(`Star_02`, `Star_02.png`);

        this.load.image(`SpellCircle_01`, `SpellCircle_01.png`);
        this.load.image(`SpellCircle_02`, `SpellCircle_02.png`);
        this.load.image(`SpellCircle_03`, `SpellCircle_03.png`);
        this.load.image(`SpellCircle_04`, `SpellCircle_04.png`);
        this.load.image(`ExplosionFlash`, `ExplosionFlash.png`);
        this.load.image(`RainbowSwirl`, `RainbowSwirl.png`);

        this.load.image(`Aura_01`, `Aura_01.png`);

        this.load.image(`Firelord`, `Firelord.png`);
        this.load.image(`Windlord`, `Windlord.png`);
        this.load.image(`Waterqueen`, `Waterqueen.png`);
        this.load.image(`Lightqueen`, `Lightqueen.png`);
        this.load.image(`Spacequeen`, `Spacequeen.png`);

        // this.load.tilemapTiledJSON(`dungeon`, `Dungeon_01.tmj`)

        // Switches to the next scene
        this.load.on(`complete`, () => {
            // Switch to the Play scene
            this.scene.start(`Play`);
        });
    }

    create() {
        const keys = this.textures.getTextureKeys();

        for (let i = 0; i < keys.length; i++) {
            const x = Phaser.Math.Between(0, 800);
            const y = Phaser.Math.Between(0, 600);

            this.add.image(x, y, keys[i]);
        }

        this.createAnimations();
    }

    // Creates the animations
    createAnimations() {
        this.anims.create({
            key: 'idle animation',
            frames: this.anims.generateFrameNumbers(`playerCharacterIdle`, { start: 0, end: 10, first: 0 }),
            frameRate: 10,
            repeat: -1
        });
        this.anims.create({
            key: 'run animation',
            frames: this.anims.generateFrameNumbers(`playerCharacterMove`, { start: 0, end: 14, first: 0 }),
            frameRate: 10,
            repeat: -1
        });
    }

    update() {

    }
}
