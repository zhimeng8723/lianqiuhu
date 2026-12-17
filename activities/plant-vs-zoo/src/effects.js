import * as T from '../../monster-rise/assets/three.module.js';
import { LIMITS, ENEMIES } from './config.js';
import { icon } from './icons.js';
import { instancedColors } from './models.js';
export class Effects {
  constructor(scene) {
    this.particles = [];
    this.pool = [];
    this.ghosts = [];
    this.shake = 0;
    this.rings = [];
    this.clock = 0;
    this.mesh = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial({
      color: 0xffffff
    }), LIMITS.particles);
    this.mesh.frustumCulled = false;
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.mesh.count = 0;
    instancedColors(this.mesh);
    scene.add(this.mesh);
    this.object = new T.Object3D();
    this.color = new T.Color();
    for (let i = 0; i < 10; i++) {
      const mesh = new T.Mesh(new T.TorusGeometry(1, .06, 4, 36, Math.PI * 1.15), new T.MeshBasicMaterial({
        color: '#dafa81',
        transparent: true,
        opacity: .8,
        depthWrite: false,
        side: T.DoubleSide
      }));
      mesh.rotation.x = Math.PI / 2;
      mesh.visible = false;
      scene.add(mesh);
      this.rings.push({
        mesh,
        life: 0,
        duration: 1
      });
    }
    this.container = document.createElement('div');
    this.container.id = 'floating';
    this.container.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden';
    document.body.append(this.container);
    this.labels = Array.from({
      length: 24
    }, () => {
      const node = document.createElement('span');
      node.style.cssText = 'position:absolute;font:bold 15px "Segoe UI",sans-serif;color:#fff2a2;text-shadow:0 2px 4px #334a27;white-space:nowrap;display:none';
      this.container.append(node);
      return {
        node,
        life: 0
      };
    });
    this.world = new T.Vector3();
    this.cameraDirection = new T.Vector3();
  }
  clear() {
    this.particles.length = 0;
    this.ghosts.length = 0;
    this.shake = 0;
    this.mesh.count = 0;
    for (const ring of this.rings) {
      ring.life = 0;
      ring.mesh.visible = false;
    }
    for (const label of this.labels) {
      label.life = 0;
      label.node.style.display = 'none';
    }
  }
  burst(x, y, z, color, count = 8, power = 2) {
    for (let i = 0; i < count && this.particles.length < LIMITS.particles; i++) {
      const p = this.pool.pop() || {};
      const a = Math.random() * Math.PI * 2,
        s = power * (.4 + Math.random() * .6);
      Object.assign(p, {
        x,
        y,
        z,
        vx: Math.sin(a) * s,
        vy: power * (.5 + Math.random()),
        vz: Math.cos(a) * s,
        life: .35 + Math.random() * .3,
        maxLife: .65,
        size: .035 + Math.random() * .065,
        color
      });
      this.particles.push(p);
    }
  }
  ring(x, z, yaw, heavy = false, zombie = false, groundY = 0) {
    const ring = this.rings.find(r => r.life <= 0) || this.rings[0];
    Object.assign(ring, {
      life: heavy ? .55 : .3,
      duration: heavy ? .55 : .3,
      explosionRadius: 0,
      heavy
    });
    ring.mesh.position.set(x, groundY + .25, z);
    ring.mesh.rotation.set(Math.PI / 2, 0, -yaw - Math.PI * .075);
    ring.mesh.material.color.set(zombie ? heavy ? '#f4c080' : '#cda5ff' : heavy ? '#ffe084' : '#c7f96e');
    ring.mesh.visible = true;
  }
  label(text, x, z, height = 1.5, iconName) {
    const label = this.labels.find(l => l.life <= 0) || this.labels[0];
    Object.assign(label, {
      life: 1.1,
      x,
      z,
      height
    });
    label.node.textContent = text;
    if (iconName) label.node.insertAdjacentHTML('afterbegin', `${icon(iconName)} `);
    label.node.style.display = 'block';
  }
  consume(events, mode = 'defense') {
    const zombie = mode === 'zombie';
    for (const e of events) {
      const y = e.y || 0;
      if (e.type === 'shot') this.burst(e.x, e.y, e.z, e.weaponId === 'melon' ? '#e4a18c' : e.weaponId === 'corn' ? '#ffe28b' : e.plantType === 'frost' ? '#8edfff' : e.source === 'player' ? '#a8e058' : '#9bd94f', 3, .5);
      if (e.type === 'armed') { this.burst(e.x, y + .5, e.z, '#ffe284', 6, 1); this.label('地雷已武装', e.x, e.z, y + 1.5); }
      if (e.type === 'explosion') {
        const melon = e.weaponId === 'melon';
        this.burst(e.x, melon ? y : y + .5, e.z, melon ? '#f28b84' : '#ffb365', melon ? 28 : 40, melon ? 4.5 : 6);
        if (melon) this.burst(e.x, y, e.z, '#6eac44', 12, 3.6);
        const ring = this.rings.find(r => r.life <= 0) || this.rings[0];
        Object.assign(ring, { life: .6, duration: .6, heavy: false, explosionRadius: e.radius });
        ring.mesh.position.set(e.x, y + (melon ? .025 : .25), e.z);
        ring.mesh.rotation.set(Math.PI / 2, 0, 0);
        ring.mesh.material.color.set(melon ? '#f7b18f' : '#ffc46b');
        this.shake = Math.max(this.shake, melon ? .07 : .15);
      }
      if (e.type === 'hit') this.burst(e.x, e.y, e.z, e.weaponId === 'corn' ? '#ffdf81' : '#ffd98a', 5, 1.5);
      if (e.type === 'butterHit') {
        this.burst(e.x, y, e.z, '#fff2b0', 9, 1.4);
        this.label('黄油眩晕', e.x, e.z, y + .45);
      }
      if (e.type === 'death') {
        this.burst(e.x, y + 1, e.z, '#b0bb84', 10, 2);
        this.ghosts.push({
          id: -Math.random(),
          type: e.enemyType,
          scale: ENEMIES[e.enemyType].scale || 1,
          x: e.x,
          z: e.z,
          y: e.y,
          yaw: e.yaw,
          life: .6,
          hp: 0,
          moving: 0,
          hit: 0
        });
      }
      if (e.type === 'plant' || e.type === 'plantDeath' || e.type === 'plantRemoved') this.burst(e.x, y + .3, e.z, '#b3da66', 12, 2.2);
      if (zombie && e.type === 'plantDeath' && e.heal > 0) this.label(`吞食 +${e.heal} 生命`, e.x, e.z, y + 2.1);
      if (e.type === 'sun') {
        this.burst(e.x, y + 1.2, e.z, '#ffd779', 5, 1);
        if (!zombie && e.source !== 'plant') this.label(`+${e.amount}`, e.x, e.z, 1.5, 'sun');
      }
      if (e.type === 'melee' || e.type === 'heavy') {
        this.ring(e.x, e.z, e.yaw, e.type === 'heavy', zombie, y);
        this.shake = Math.max(this.shake, e.type === 'heavy' ? .2 : zombie ? .035 : .06);
        if (e.type === 'heavy') this.burst(e.x, y + .4, e.z, zombie ? '#cda5ff' : '#d2ef88', 22, 4);
        if (zombie) this.burst(e.x + Math.sin(e.yaw) * 1.4, y + 1, e.z + Math.cos(e.yaw) * 1.4, '#d6b9ff', 5, 1.2);
      }
      if (e.type === 'dash') {
        this.burst(e.x, y + .25, e.z, zombie ? '#cab0e9' : '#c2e996', 10, 1.8);
        if (zombie) this.shake = Math.max(this.shake, .055);
      }
      if (e.type === 'summon') {
        this.burst(e.x, y + .25, e.z, '#cda5ff', 15, 2.2);
        this.ring(e.x, e.z, Math.PI, false, true, y);
        this.label(`${ENEMIES[e.enemyType]?.name || '同伴'}出墓`, e.x, e.z, y + 1.5);
      }
      if (e.type === 'coreLayer') {
        this.burst(e.x, y + 2.55, e.z, '#ffdda0', 28, 3.8);
        this.label(e.layersRemaining > 0 ? `护甲破碎 · 剩余 ${e.layersRemaining} 层` : '风车核心已攻破', e.x, e.z, y + 1.5);
        this.shake = Math.max(this.shake, .12);
      }
      if (e.type === 'energy' && e.amount > 0) this.label(`墓土 +${e.amount}`, e.x, e.z, y + 1.5);
      if (e.type === 'graveBuilt') { this.burst(e.x, y + .5, e.z, '#d6b9ff', 18, 2); this.label('坟墓建成', e.x, e.z, y + 1.5); }
      if (e.type === 'graveBuildStart') this.burst(e.x, y + .2, e.z, '#b4a1c1', 10, 1.3);
      if (e.type === 'giantSmash') {
        this.burst(e.x, y + .2, e.z, e.hit ? '#d4b27a' : '#b5ab88', e.hit ? 26 : 12, 3.8);
        const ring = this.rings.find(r => r.life <= 0) || this.rings[0];
        Object.assign(ring, { life: .42, duration: .42, heavy: false, explosionRadius: 1.9 });
        ring.mesh.position.set(e.x, y + .07, e.z);
        ring.mesh.rotation.set(Math.PI / 2, 0, 0);
        ring.mesh.material.color.set('#f1d28d');
        this.shake = Math.max(this.shake, .1);
        if (e.hit) this.label('重砸摧毁', e.x, e.z, y + 2.35);
      }
      if (e.type === 'capture' || e.type === 'territoryCaptured') { this.burst(e.x, y + .5, e.z, '#ffdc84', 28, 3); this.label('领地已占领', e.x, e.z, y + 2); }
      if (e.type === 'hurt' || e.type === 'baseHit') this.shake = Math.max(this.shake, .075);
      if (e.type === 'shieldHit') this.shake = Math.max(this.shake, .025);
      if (e.type === 'shieldBroken') this.burst(e.x, y, e.z, '#c3d0d7', 12, 1.7);
      if (zombie && e.type === 'shopPurchased') {
        const color = e.itemId === 'potion' ? '#a7efbc' : e.itemId === 'smoke' ? '#c5b8d8' : '#edd195';
        this.burst(e.x, y + .8, e.z, color, e.itemId === 'horn' ? 20 : 12, 1.5);
        if (e.itemId === 'potion') this.label(`恢复 +${e.healAmount} 生命`, e.x, e.z, y + 2);
        else if (e.itemId === 'horn') this.label(`鼓舞 ${e.affectedCount} 名友军`, e.x, e.z, y + 2);
        else if (e.itemId === 'smoke') this.label('烟雾压制', e.x, e.z, y + 2);
        else if (e.itemId === 'fertilizer') this.label('墓地催生', e.x, e.z, y + 2);
      }
    }
  }
  update(dt, camera, width, height, animate = true) {
    if (animate) {
      this.clock += dt;
      this.shake = Math.max(0, this.shake - dt * .7);
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.pool.push(p);
          this.particles.splice(i, 1);
          continue;
        }
        p.vy -= 7 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }
      for (let i = this.ghosts.length - 1; i >= 0; i--) {
        this.ghosts[i].life -= dt;
        if (this.ghosts[i].life <= 0) this.ghosts.splice(i, 1);
      }
    }
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i],
        s = p.size * Math.min(1, p.life * 6);
      this.object.position.set(p.x, Math.max(.025, p.y), p.z);
      this.object.scale.set(s, s, s);
      this.object.rotation.set(this.clock * 3, i, this.clock);
      this.object.updateMatrix();
      this.mesh.setMatrixAt(i, this.object.matrix);
      this.color.set(p.color);
      this.mesh.setColorAt(i, this.color);
    }
    this.mesh.count = this.particles.length;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    for (const r of this.rings) {
      if (animate) r.life = Math.max(0, r.life - dt);
      r.mesh.visible = r.life > 0;
      if (!r.mesh.visible) continue;
      const f = 1 - r.life / r.duration,
        s = r.explosionRadius ? .5 + f * r.explosionRadius : (r.heavy ? 1 : .7) + f * (r.heavy ? 3.5 : 1.7);
      r.mesh.scale.set(s, s, s);
      r.mesh.material.opacity = (1 - f) * .85;
    }
    camera.getWorldDirection(this.cameraDirection);
    for (const l of this.labels) {
      if (animate) l.life = Math.max(0, l.life - dt);
      if (l.life <= 0) {
        l.node.style.display = 'none';
        continue;
      }
      this.world.set(l.x, l.height + (1.1 - l.life) * 1.3, l.z);
      const front = this.world.clone().sub(camera.position).dot(this.cameraDirection) > 0;
      this.world.project(camera);
      l.node.style.display = front ? 'block' : 'none';
      l.node.style.left = `${(this.world.x * .5 + .5) * width}px`;
      l.node.style.top = `${(-this.world.y * .5 + .5) * height}px`;
      l.node.style.opacity = Math.min(1, l.life * 3);
      l.node.style.transform = 'translate(-50%,-50%)';
    }
  }
}
